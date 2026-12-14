import { z } from "zod";
import { AI_LIMITS, GEMINI_MODEL } from "@/config/ai";
import type { MediaType, OrderLineItem } from "@/types/wa-ops";

export const ExtractedOrderSchema = z.object({
  customerName: z.string().default("WhatsApp Customer"),
  languageDetected: z.string().default("English / Hinglish"),
  aiSummary: z.string(),
  transcriptOrOcr: z.string(),
  deliveryAddress: z.string().default("Confirm delivery address on WhatsApp"),
  requestedDeliveryDate: z.string().optional(),
  confidenceScore: z.number().min(0).max(1).default(0.88),
  items: z
    .array(
      z.object({
        name: z.string(),
        qty: z.number().positive().default(1),
        unit: z.string().default("pcs"),
        unitPrice: z.number().nonnegative().default(0),
        gstRate: z.number().min(0).max(28).default(18),
        confidence: z.enum(["high", "medium", "low"]).default("medium"),
        note: z.string().optional(),
      }),
    )
    .default([]),
});

export type ExtractedOrder = z.infer<typeof ExtractedOrderSchema>;

export interface MultimodalAttachmentInput {
  fileName: string;
  mimeType: string;
  mediaType: MediaType;
  base64Data?: string;
  durationSec?: number;
  caption?: string;
}

export interface ExtractOrderInput {
  customerName?: string;
  customerPhone: string;
  textMessage?: string;
  attachments?: MultimodalAttachmentInput[];
}

export interface ExtractOrderResult {
  extracted: ExtractedOrder;
  usedLiveGemini: boolean;
  itemsWithIds: OrderLineItem[];
}

function normalizeUnitPrice(name: string): number {
  const lower = name.toLowerCase();
  if (lower.includes("cake")) return 1800;
  if (lower.includes("hamper") || lower.includes("gift")) return 450;
  if (lower.includes("wire") || lower.includes("cable") || lower.includes("coil"))
    return 1950;
  if (lower.includes("switch") || lower.includes("mcb")) return 190;
  if (lower.includes("oil") || lower.includes("lubricant")) return 320;
  if (lower.includes("saree") || lower.includes("kurta") || lower.includes("suit"))
    return 1450;
  if (lower.includes("box") || lower.includes("bag")) return 65;
  return 350;
}

function deterministicFallbackExtract(input: ExtractOrderInput): ExtractedOrder {
  const rawText = (input.textMessage ?? "").trim();
  const attachments = input.attachments ?? [];

  const channels = new Set<string>();
  for (const att of attachments) channels.add(att.mediaType);
  if (rawText) channels.add("text");

  const items: ExtractedOrder["items"] = [];
  // Simple pattern matcher for "<qty> <unit?> <item name>" in text/captions
  const combinedText = [
    rawText,
    ...attachments.map((a) => a.caption ?? ""),
  ]
    .filter(Boolean)
    .join("\n");

  const itemRegex =
    /(\d+(?:\.\d+)?)\s*(kg|g|pcs|pc|nos|box|boxes|rolls|roll|sets|set|coils|coil|bottles|litres|l|packets|pkt)?\s+([a-zA-Z0-9\-\s]{3,48})/i;
  const clauses = combinedText
    .split(/(?:,|\n|\band\b|\baur\b|\+)/i)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const clause of clauses) {
    if (items.length >= 6) break;
    const match = itemRegex.exec(clause);
    if (!match) continue;
    const qty = Number.parseFloat(match[1]);
    const unit = (match[2] || "pcs").toLowerCase();
    const rawName = match[3]
      .replace(/\b(by|tomorrow|today|urgent|please|plz|at|to|for|chahiye|bhej|dena|kal|aaj)\b.*$/i, "")
      .trim();
    if (rawName.length >= 3 && qty > 0) {
      items.push({
        name: rawName.replace(/\b\w/g, (c) => c.toUpperCase()),
        qty,
        unit,
        unitPrice: normalizeUnitPrice(rawName),
        gstRate: 18,
        confidence: "medium",
        note: "Verify rate & specification before sending UPI link",
      });
    }
  }

  if (items.length === 0) {
    const mediaLabel =
      attachments[0]?.mediaType === "audio"
        ? "Voice Order Item (Review Audio)"
        : attachments[0]?.mediaType === "image"
          ? "Parchi / Photo Item (Review Image)"
          : attachments[0]?.mediaType === "video"
            ? "Custom Video Reference Item"
            : "Custom WhatsApp Order Item";

    items.push({
      name: mediaLabel,
      qty: 1,
      unit: "lot",
      unitPrice: 1500,
      gstRate: 18,
      confidence: "low",
      note: "Add GEMINI_API_KEY in .env.local for live multimodal audio/image/video AI parsing",
    });
  }

  const attachmentTranscripts = attachments.map((att) => {
    if (att.mediaType === "audio") {
      return `[Voice Note ${att.fileName}]: Attached audio received (${att.durationSec ?? 15}s). Ready for owner playback.`;
    }
    if (att.mediaType === "image") {
      return `[Image ${att.fileName}]: Photo/parchi attached${att.caption ? ` — "${att.caption}"` : ""}.`;
    }
    if (att.mediaType === "video") {
      return `[Video ${att.fileName}]: Video clip attached${att.caption ? ` — "${att.caption}"` : ""}.`;
    }
    return `[Document ${att.fileName}]: File attached.`;
  });

  const transcriptParts = [
    rawText ? `[Text]: "${rawText}"` : "",
    ...attachmentTranscripts,
  ].filter(Boolean);

  const addressMatch = combinedText.match(
    /(?:deliver(?:y)?\s*(?:at|to|address)?[:\-]?\s*|at\s+)([a-zA-Z0-9,\-\s]{8,80})/i,
  );

  const summaryItems = items
    .map((i) => `${i.qty} ${i.unit} ${i.name}`)
    .slice(0, 3)
    .join(", ");

  return {
    customerName: input.customerName?.trim() || "WhatsApp Customer",
    languageDetected:
      /\b(bhaiya|kal|aaj|bhej|chahiye|dena|shaam|subah|aur)\b/i.test(combinedText)
        ? "Hinglish / Hindi"
        : "English",
    aiSummary: `${summaryItems}${attachments.length ? ` (+ ${attachments.length} media attachment${attachments.length > 1 ? "s" : ""})` : ""}. Review rate & push advance UPI link.`,
    transcriptOrOcr:
      transcriptParts.join("\n") || "Inbound WhatsApp order message received.",
    deliveryAddress: addressMatch?.[1]?.trim() || "Confirm delivery address on WhatsApp",
    requestedDeliveryDate: /\btomorrow|kal\b/i.test(combinedText)
      ? "Tomorrow"
      : /\btoday|aaj\b/i.test(combinedText)
        ? "Today"
        : undefined,
    confidenceScore: items[0]?.confidence === "low" ? 0.68 : 0.84,
    items,
  };
}

export async function extractOrderFromWhatsApp(
  input: ExtractOrderInput,
): Promise<ExtractOrderResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const attachments = input.attachments ?? [];

  if (!apiKey) {
    const fallback = deterministicFallbackExtract(input);
    return {
      extracted: fallback,
      usedLiveGemini: false,
      itemsWithIds: fallback.items.map((item, idx) => ({
        ...item,
        id: `itm_${Date.now()}_${idx}`,
      })),
    };
  }

  const systemPrompt = `You are an operations AI assistant for an Indian SMB running orders on WhatsApp.
Analyze ALL provided customer inputs (text, voice note audio, handwritten parchi or product photos, videos, PDFs).
Audio/text may be in Hindi, Hinglish, English, or other Indian languages.
Extract a structured JSON order ticket for the business owner.
Rules:
1. Write "aiSummary" in crisp, plain English (max 2 sentences) highlighting items, urgency, and any ambiguity the owner must double-check.
2. In "transcriptOrOcr", provide an accurate transcript/translation of any audio or OCR of handwritten notes/images.
3. For each item, estimate a realistic INR "unitPrice" only if mentioned or obvious, otherwise 0 with confidence "low" and a helpful "note".
4. Return ONLY valid JSON matching this schema:
{
  "customerName": string,
  "languageDetected": string,
  "aiSummary": string,
  "transcriptOrOcr": string,
  "deliveryAddress": string,
  "requestedDeliveryDate": string | null,
  "confidenceScore": number (0 to 1),
  "items": [
    {
      "name": string,
      "qty": number,
      "unit": string,
      "unitPrice": number,
      "gstRate": number,
      "confidence": "high" | "medium" | "low",
      "note": string | null
    }
  ]
}`;

  const parts: Array<Record<string, unknown>> = [
    {
      text: `${systemPrompt}\n\nCustomer Name (if known): ${input.customerName || "Unknown"}\nCustomer Phone: ${input.customerPhone}\nText Message: ${input.textMessage || "(none)"}`,
    },
  ];

  for (const att of attachments) {
    if (att.base64Data && att.mimeType) {
      parts.push({
        inlineData: {
          mimeType: att.mimeType,
          data: att.base64Data,
        },
      });
      if (att.caption) {
        parts.push({ text: `Attachment (${att.fileName}) caption: ${att.caption}` });
      }
    } else {
      parts.push({
        text: `Attachment metadata: ${att.mediaType} (${att.fileName})${att.caption ? `, caption: ${att.caption}` : ""}`,
      });
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_LIMITS.timeoutMs);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      },
    );
    clearTimeout(timer);

    if (!response.ok) {
      const errText = await response.text();
      console.warn("[wa-ops/ai-extractor] Gemini error, using fallback:", errText);
      const fallback = deterministicFallbackExtract(input);
      return {
        extracted: fallback,
        usedLiveGemini: false,
        itemsWithIds: fallback.items.map((item, idx) => ({
          ...item,
          id: `itm_${Date.now()}_${idx}`,
        })),
      };
    }

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsedJson = JSON.parse(rawText);
    const validated = ExtractedOrderSchema.parse(parsedJson);

    return {
      extracted: validated,
      usedLiveGemini: true,
      itemsWithIds: validated.items.map((item, idx) => ({
        ...item,
        id: `itm_${Date.now()}_${idx}`,
      })),
    };
  } catch (err) {
    console.warn("[wa-ops/ai-extractor] Falling back due to error:", err);
    const fallback = deterministicFallbackExtract(input);
    return {
      extracted: fallback,
      usedLiveGemini: false,
      itemsWithIds: fallback.items.map((item, idx) => ({
        ...item,
        id: `itm_${Date.now()}_${idx}`,
      })),
    };
  }
}
