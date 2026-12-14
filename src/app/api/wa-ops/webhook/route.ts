import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { MultimodalAttachmentInput } from "@/server/wa-ops/ai-extractor";
import { ingestInboundOrder } from "@/server/wa-ops/ticket-service";
import type { MediaType } from "@/types/wa-ops";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  const expectedToken =
    process.env.WHATSAPP_VERIFY_TOKEN?.trim() || "dhanvera_wa_verify";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

function verifyMetaSignature(rawBody: string, headerSig: string | null): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (!appSecret) return true; // Skip in local sandbox when secret isn't set
  if (!headerSig?.startsWith("sha256=")) return false;

  const expected = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  const provided = headerSig.slice("sha256=".length);
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}

async function downloadMetaMedia(
  mediaId: string,
  mediaType: MediaType,
  caption?: string,
): Promise<MultimodalAttachmentInput | null> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  if (!token) {
    return {
      fileName: `wa_${mediaType}_${mediaId}.bin`,
      mimeType:
        mediaType === "audio"
          ? "audio/ogg"
          : mediaType === "image"
            ? "image/jpeg"
            : mediaType === "video"
              ? "video/mp4"
              : "application/pdf",
      mediaType,
      caption,
    };
  }

  try {
    const metaRes = await fetch(`https://graph.facebook.com/v21.0/${mediaId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!metaRes.ok) return null;
    const metaJson = (await metaRes.json()) as {
      url?: string;
      mime_type?: string;
    };
    if (!metaJson.url) return null;

    const binRes = await fetch(metaJson.url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!binRes.ok) return null;
    const arr = await binRes.arrayBuffer();
    const mimeType = metaJson.mime_type || "application/octet-stream";
    const ext = mimeType.split("/")[1]?.split(";")[0] || "bin";
    return {
      fileName: `wa_${mediaType}_${mediaId}.${ext}`,
      mimeType,
      mediaType,
      base64Data: Buffer.from(arr).toString("base64"),
      caption,
    };
  } catch {
    return null;
  }
}

interface MetaWebhookPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        contacts?: Array<{ wa_id?: string; profile?: { name?: string } }>;
        messages?: Array<{
          id?: string;
          from?: string;
          type?: string;
          text?: { body?: string };
          audio?: { id?: string; mime_type?: string };
          image?: { id?: string; caption?: string; mime_type?: string };
          video?: { id?: string; caption?: string; mime_type?: string };
          document?: {
            id?: string;
            filename?: string;
            caption?: string;
            mime_type?: string;
          };
        }>;
      };
    }>;
  }>;
}

/**
 * Meta WhatsApp Cloud API Inbound Messages Webhook (POST)
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("x-hub-signature-256");
    if (!verifyMetaSignature(rawBody, sig)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as MetaWebhookPayload;
    const createdTicketIds: string[] = [];

    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value;
        const contact = value?.contacts?.[0];
        for (const msg of value?.messages ?? []) {
          const customerPhone = msg.from ? `+${msg.from}` : "+91 98000 00000";
          const customerName = contact?.profile?.name;
          const attachments: MultimodalAttachmentInput[] = [];
          let textMessage = msg.text?.body;

          if (msg.type === "audio" && msg.audio?.id) {
            const att = await downloadMetaMedia(msg.audio.id, "audio");
            if (att) attachments.push(att);
          } else if (msg.type === "image" && msg.image?.id) {
            textMessage = msg.image.caption ?? textMessage;
            const att = await downloadMetaMedia(
              msg.image.id,
              "image",
              msg.image.caption,
            );
            if (att) attachments.push(att);
          } else if (msg.type === "video" && msg.video?.id) {
            textMessage = msg.video.caption ?? textMessage;
            const att = await downloadMetaMedia(
              msg.video.id,
              "video",
              msg.video.caption,
            );
            if (att) attachments.push(att);
          } else if (msg.type === "document" && msg.document?.id) {
            textMessage = msg.document.caption ?? textMessage;
            const att = await downloadMetaMedia(
              msg.document.id,
              "document",
              msg.document.caption,
            );
            if (att) attachments.push(att);
          }

          if (textMessage || attachments.length > 0) {
            const { ticket } = await ingestInboundOrder({
              customerName,
              customerPhone,
              textMessage,
              attachments,
              waMessageId: msg.id,
            });
            createdTicketIds.push(ticket.id);
          }
        }
      }
    }

    return NextResponse.json({
      received: true,
      createdTickets: createdTicketIds,
    });
  } catch (err) {
    console.error("[api/wa-ops/webhook] Error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
