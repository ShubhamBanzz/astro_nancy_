import { NextRequest, NextResponse } from "next/server";
import type { MultimodalAttachmentInput } from "@/server/wa-ops/ai-extractor";
import { readWaOpsDb, resetWaOpsDb } from "@/server/wa-ops/store";
import { ingestInboundOrder } from "@/server/wa-ops/ticket-service";
import type { MediaType } from "@/types/wa-ops";

function inferMediaType(mimeType: string): MediaType {
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "document";
}

export async function GET() {
  const db = readWaOpsDb();
  return NextResponse.json({
    ...db,
    envStatus: {
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
      hasWhatsAppApi: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
          process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
      ),
      hasRazorpay: Boolean(
        process.env.RAZORPAY_KEY_ID?.trim() &&
          process.env.RAZORPAY_KEY_SECRET?.trim(),
      ),
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const customerName = String(formData.get("customerName") ?? "").trim();
      const customerPhone = String(formData.get("customerPhone") ?? "").trim();
      const customerGstin = String(formData.get("customerGstin") ?? "").trim();
      const textMessage = String(formData.get("textMessage") ?? "").trim();

      const files = formData.getAll("files");
      const attachments: MultimodalAttachmentInput[] = [];

      for (const entry of files) {
        if (entry instanceof File && entry.size > 0) {
          const arrayBuf = await entry.arrayBuffer();
          // Guard against huge uploads in MVP (> 12MB)
          if (arrayBuf.byteLength > 12 * 1024 * 1024) {
            return NextResponse.json(
              { error: `File ${entry.name} exceeds 12MB MVP limit.` },
              { status: 400 },
            );
          }
          const mimeType = entry.type || "application/octet-stream";
          attachments.push({
            fileName: entry.name,
            mimeType,
            mediaType: inferMediaType(mimeType),
            base64Data: Buffer.from(arrayBuf).toString("base64"),
            caption: textMessage || undefined,
          });
        }
      }

      if (!textMessage && attachments.length === 0) {
        return NextResponse.json(
          { error: "Provide a WhatsApp message or at least one media file." },
          { status: 400 },
        );
      }

      const result = await ingestInboundOrder({
        customerName: customerName || undefined,
        customerPhone: customerPhone || "+91 98111 22334",
        customerGstin: customerGstin || undefined,
        textMessage: textMessage || undefined,
        attachments,
      });

      return NextResponse.json(result, { status: 201 });
    }

    const body = (await req.json()) as {
      action?: string;
      customerName?: string;
      customerPhone?: string;
      customerGstin?: string;
      textMessage?: string;
      attachments?: MultimodalAttachmentInput[];
    };

    if (body.action === "reset_demo") {
      const db = resetWaOpsDb();
      return NextResponse.json({ reset: true, ...db });
    }

    if (!body.textMessage?.trim() && !(body.attachments && body.attachments.length > 0)) {
      return NextResponse.json(
        { error: "Provide textMessage or attachments to ingest an order." },
        { status: 400 },
      );
    }

    const result = await ingestInboundOrder({
      customerName: body.customerName,
      customerPhone: body.customerPhone || "+91 98111 22334",
      customerGstin: body.customerGstin,
      textMessage: body.textMessage,
      attachments: body.attachments,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[api/wa-ops/tickets] POST error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to ingest order" },
      { status: 500 },
    );
  }
}
