import fs from "node:fs";
import path from "node:path";
import {
  extractOrderFromWhatsApp,
  type MultimodalAttachmentInput,
} from "@/server/wa-ops/ai-extractor";
import {
  readWaOpsDb,
  recalculateTicketTotals,
  writeWaOpsDb,
} from "@/server/wa-ops/store";
import {
  createPaymentRequestRecord,
  generateInvoiceAndLedger,
} from "@/server/wa-ops/upi-invoice";
import type {
  KanbanStage,
  MediaType,
  OrderLineItem,
  OrderTicket,
  TicketMediaAttachment,
} from "@/types/wa-ops";

const UPLOAD_DIR = path.join(process.cwd(), "public", "wa-ops-uploads");

function saveMediaToPublicDisk(
  fileName: string,
  base64Data?: string,
): string | undefined {
  if (!base64Data) return undefined;
  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const fullPath = path.join(UPLOAD_DIR, safeName);
    fs.writeFileSync(fullPath, Buffer.from(base64Data, "base64"));
    return `/wa-ops-uploads/${safeName}`;
  } catch (err) {
    console.warn("[wa-ops/ticket-service] Failed saving media:", err);
    return undefined;
  }
}

export async function dispatchWhatsAppOutbound(params: {
  toPhone: string;
  text: string;
  lastCustomerInboundAt: string;
}): Promise<{ deliveredViaMetaApi: boolean; windowMode: "free_form_24h" | "utility_template" }> {
  const inboundMs = Date.parse(params.lastCustomerInboundAt);
  const within24h = !Number.isNaN(inboundMs) && Date.now() - inboundMs < 24 * 3_600_000;
  const windowMode = within24h ? "free_form_24h" : "utility_template";

  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneNumberId) {
    return { deliveredViaMetaApi: false, windowMode };
  }

  try {
    const cleanPhone = params.toPhone.replace(/[^0-9]/g, "");
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: cleanPhone,
          type: "text",
          text: { body: params.text },
        }),
      },
    );
    return { deliveredViaMetaApi: res.ok, windowMode };
  } catch {
    return { deliveredViaMetaApi: false, windowMode };
  }
}

export async function ingestInboundOrder(params: {
  customerName?: string;
  customerPhone: string;
  customerGstin?: string;
  textMessage?: string;
  attachments?: MultimodalAttachmentInput[];
  waMessageId?: string;
}): Promise<{ ticket: OrderTicket; usedLiveGemini: boolean }> {
  const db = readWaOpsDb();
  const { extracted, usedLiveGemini, itemsWithIds } =
    await extractOrderFromWhatsApp({
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      textMessage: params.textMessage,
      attachments: params.attachments,
    });

  const nowIso = new Date().toISOString();
  const seq = db.merchant.nextTicketSeq;
  db.merchant.nextTicketSeq = seq + 1;

  const storedAttachments: TicketMediaAttachment[] = (params.attachments ?? []).map(
    (att, idx) => ({
      id: `att_${Date.now()}_${idx}`,
      type: att.mediaType,
      fileName: att.fileName,
      mimeType: att.mimeType,
      url: saveMediaToPublicDisk(att.fileName, att.base64Data),
      durationSec: att.durationSec,
      caption: att.caption,
      aiNotes: usedLiveGemini
        ? "Analyzed via Gemini Multimodal"
        : "Parsed via local fallback",
    }),
  );

  const sourceSet = new Set<MediaType>();
  if (params.textMessage?.trim()) sourceSet.add("text");
  for (const att of storedAttachments) sourceSet.add(att.type);
  if (sourceSet.size === 0) sourceSet.add("text");

  const messages: OrderTicket["messages"] = [];
  if (params.textMessage?.trim()) {
    messages.push({
      id: `msg_${Date.now()}_txt`,
      direction: "inbound",
      kind: "customer_message",
      mediaType: "text",
      text: params.textMessage.trim(),
      timestamp: nowIso,
      waMessageId: params.waMessageId,
    });
  }
  storedAttachments.forEach((att, idx) => {
    const prefix =
      att.type === "audio"
        ? "🎤 Voice Note"
        : att.type === "image"
          ? "📷 Image"
          : att.type === "video"
            ? "🎥 Video"
            : "📎 Document";
    messages.push({
      id: `msg_${Date.now()}_att_${idx}`,
      direction: "inbound",
      kind: "customer_message",
      mediaType: att.type,
      mediaUrl: att.url,
      text: `${prefix}: ${att.fileName}${att.caption ? ` — "${att.caption}"` : ""}`,
      timestamp: nowIso,
    });
  });

  const draftTicket: OrderTicket = recalculateTicketTotals(
    {
      id: `tkt_${seq}_${Date.now()}`,
      ticketNumber: `ORD-${seq}`,
      stage: "ai_draft",
      customerName:
        params.customerName?.trim() || extracted.customerName || "WhatsApp Customer",
      customerPhone: params.customerPhone.trim() || "+91 98000 00000",
      customerGstin: params.customerGstin?.trim() || undefined,
      deliveryAddress: extracted.deliveryAddress,
      requestedDeliveryDate: extracted.requestedDeliveryDate,
      languageDetected: extracted.languageDetected,
      aiSummary: extracted.aiSummary,
      aiTranscriptOrOcr: extracted.transcriptOrOcr,
      aiConfidence: extracted.confidenceScore,
      sourceChannels: Array.from(sourceSet),
      items: itemsWithIds,
      attachments: storedAttachments,
      messages,
      payments: [],
      advancePercent: db.merchant.defaultAdvancePercent,
      advanceAmount: 0,
      subtotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      amountPaid: 0,
      balanceDue: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastCustomerInboundAt: nowIso,
    },
    db.merchant.gstEnabled,
  );

  db.tickets.unshift(draftTicket);
  writeWaOpsDb(db);

  return { ticket: draftTicket, usedLiveGemini };
}

export type TicketActionPayload =
  | {
      action: "update_details";
      customerName?: string;
      customerGstin?: string;
      deliveryAddress?: string;
      requestedDeliveryDate?: string;
      advancePercent?: number;
      deliveryPartner?: string;
      trackingCode?: string;
      items?: OrderLineItem[];
    }
  | {
      action: "move_stage";
      targetStage: KanbanStage;
    }
  | {
      action: "request_advance_upi";
    }
  | {
      action: "confirm_payment";
      paymentId?: string;
      method?: "upi_link" | "cash_manual";
      amount?: number;
      referenceId?: string;
    }
  | {
      action: "request_balance_upi";
    }
  | {
      action: "dispatch_delivery";
      deliveryPartner: string;
      trackingCode?: string;
    }
  | {
      action: "mark_delivered_and_invoice";
    }
  | {
      action: "send_whatsapp_reply";
      text: string;
    };

export async function applyTicketAction(
  ticketId: string,
  payload: TicketActionPayload,
): Promise<OrderTicket> {
  const db = readWaOpsDb();
  const idx = db.tickets.findIndex((t) => t.id === ticketId);
  if (idx === -1) {
    throw new Error("Ticket not found");
  }

  let ticket = { ...db.tickets[idx] };
  const nowIso = new Date().toISOString();

  if (payload.action === "update_details") {
    if (payload.customerName !== undefined) ticket.customerName = payload.customerName;
    if (payload.customerGstin !== undefined)
      ticket.customerGstin = payload.customerGstin || undefined;
    if (payload.deliveryAddress !== undefined)
      ticket.deliveryAddress = payload.deliveryAddress;
    if (payload.requestedDeliveryDate !== undefined)
      ticket.requestedDeliveryDate = payload.requestedDeliveryDate || undefined;
    if (payload.advancePercent !== undefined)
      ticket.advancePercent = Math.min(100, Math.max(0, payload.advancePercent));
    if (payload.deliveryPartner !== undefined)
      ticket.deliveryPartner = payload.deliveryPartner;
    if (payload.trackingCode !== undefined) ticket.trackingCode = payload.trackingCode;
    if (payload.items !== undefined) ticket.items = payload.items;
    ticket = recalculateTicketTotals(ticket, db.merchant.gstEnabled);
  } else if (payload.action === "request_advance_upi") {
    ticket = recalculateTicketTotals(ticket, db.merchant.gstEnabled);
    const advAmount =
      ticket.advanceAmount > 0 ? ticket.advanceAmount : ticket.grandTotal;
    const payReq = await createPaymentRequestRecord({
      ticket,
      merchant: db.merchant,
      type: "advance",
      amount: advAmount,
    });
    ticket.payments = [...ticket.payments, payReq];
    ticket.stage = "advance_requested";
    const waText = `Namaste ${ticket.customerName}! Your order ${ticket.ticketNumber} (Total ₹${ticket.grandTotal.toLocaleString("en-IN")}) is confirmed. Please pay ${ticket.advancePercent}% advance of ₹${payReq.amount.toLocaleString("en-IN")} via UPI: ${payReq.upiUri}`;
    const dispatch = await dispatchWhatsAppOutbound({
      toPhone: ticket.customerPhone,
      text: waText,
      lastCustomerInboundAt: ticket.lastCustomerInboundAt,
    });
    ticket.messages = [
      ...ticket.messages,
      {
        id: `msg_${Date.now()}`,
        direction: "outbound",
        kind: "upi_request",
        text: `🔔 Advance UPI Notification pushed (${dispatch.windowMode === "free_form_24h" ? "24h Window" : "Utility Template"}): ₹${payReq.amount.toLocaleString("en-IN")} • Link: ${payReq.upiUri}`,
        timestamp: nowIso,
      },
    ];
  } else if (payload.action === "confirm_payment") {
    let targetPayment = payload.paymentId
      ? ticket.payments.find((p) => p.id === payload.paymentId)
      : ticket.payments.find((p) => p.status === "pending");

    const paidAmt =
      payload.amount ??
      targetPayment?.amount ??
      (ticket.amountPaid === 0 ? ticket.advanceAmount || ticket.grandTotal : ticket.balanceDue);
    const refId =
      payload.referenceId?.trim() ||
      targetPayment?.referenceId ||
      `UTR${Date.now().toString().slice(-10)}`;

    if (targetPayment) {
      ticket.payments = ticket.payments.map((p) =>
        p.id === targetPayment!.id
          ? {
              ...p,
              status: "paid",
              method: payload.method ?? p.method,
              referenceId: refId,
              paidAt: nowIso,
            }
          : p,
      );
    } else {
      targetPayment = {
        id: `pay_${Date.now()}`,
        ticketId: ticket.id,
        type: ticket.amountPaid === 0 && paidAmt < ticket.grandTotal ? "advance" : "balance",
        amount: paidAmt,
        status: "paid",
        method: payload.method ?? "cash_manual",
        upiUri: "",
        referenceId: refId,
        createdAt: nowIso,
        paidAt: nowIso,
      };
      ticket.payments = [...ticket.payments, targetPayment];
    }

    ticket = recalculateTicketTotals(ticket, db.merchant.gstEnabled);

    db.ledger.unshift({
      id: `led_${Date.now()}`,
      date: nowIso,
      type:
        targetPayment.type === "advance" ? "advance_receipt" : "balance_receipt",
      ticketNumber: ticket.ticketNumber,
      partyName: ticket.customerName,
      debit: 0,
      credit: paidAmt,
      taxComponent: 0,
      mode:
        payload.method === "cash_manual"
          ? `Cash / Direct (${refId})`
          : `UPI (${refId})`,
      notes: `${targetPayment.type === "advance" ? "Advance" : "Balance/Full"} payment recorded`,
    });

    ticket.messages = [
      ...ticket.messages,
      {
        id: `msg_${Date.now()}`,
        direction: "inbound",
        kind: "payment_receipt",
        text: `✅ Payment Verified: ₹${paidAmt.toLocaleString("en-IN")} (${refId}). Balance remaining: ₹${ticket.balanceDue.toLocaleString("en-IN")}.`,
        timestamp: nowIso,
      },
    ];

    if (ticket.stage === "ai_draft" || ticket.stage === "advance_requested") {
      ticket.stage = "in_progress";
    } else if (ticket.stage === "balance_due" && ticket.balanceDue <= 0) {
      ticket.stage = "out_for_delivery";
    }
  } else if (payload.action === "request_balance_upi") {
    ticket = recalculateTicketTotals(ticket, db.merchant.gstEnabled);
    if (ticket.balanceDue > 0) {
      const payReq = await createPaymentRequestRecord({
        ticket,
        merchant: db.merchant,
        type: "balance",
        amount: ticket.balanceDue,
      });
      ticket.payments = [...ticket.payments, payReq];
      const waText = `Your order ${ticket.ticketNumber} is packed and ready! Please clear the balance of ₹${payReq.amount.toLocaleString("en-IN")} via UPI: ${payReq.upiUri}`;
      await dispatchWhatsAppOutbound({
        toPhone: ticket.customerPhone,
        text: waText,
        lastCustomerInboundAt: ticket.lastCustomerInboundAt,
      });
      ticket.messages = [
        ...ticket.messages,
        {
          id: `msg_${Date.now()}`,
          direction: "outbound",
          kind: "upi_request",
          text: `🔔 Balance UPI Request Sent: ₹${payReq.amount.toLocaleString("en-IN")} • Link: ${payReq.upiUri}`,
          timestamp: nowIso,
        },
      ];
    }
    ticket.stage = "balance_due";
  } else if (payload.action === "dispatch_delivery") {
    ticket.deliveryPartner = payload.deliveryPartner.trim() || "Local Rider";
    ticket.trackingCode =
      payload.trackingCode?.trim() || `TRK-${ticket.ticketNumber.replace("ORD-", "")}`;
    ticket.stage = "out_for_delivery";
    const waText = `🚚 Order ${ticket.ticketNumber} is Out for Delivery via ${ticket.deliveryPartner} (Ref: ${ticket.trackingCode}).`;
    await dispatchWhatsAppOutbound({
      toPhone: ticket.customerPhone,
      text: waText,
      lastCustomerInboundAt: ticket.lastCustomerInboundAt,
    });
    ticket.messages = [
      ...ticket.messages,
      {
        id: `msg_${Date.now()}`,
        direction: "outbound",
        kind: "delivery_update",
        text: waText,
        timestamp: nowIso,
      },
    ];
  } else if (payload.action === "mark_delivered_and_invoice" || (payload.action === "move_stage" && payload.targetStage === "delivered_invoiced")) {
    ticket = recalculateTicketTotals(ticket, db.merchant.gstEnabled);
    if (!ticket.invoiceId) {
      const { invoice, ledgerEntry, nextInvoiceSeq } = generateInvoiceAndLedger({
        ticket,
        merchant: db.merchant,
      });
      db.merchant.nextInvoiceSeq = nextInvoiceSeq;
      db.invoices.unshift(invoice);
      db.ledger.unshift(ledgerEntry);
      ticket.invoiceId = invoice.id;
      ticket.invoiceNumber = invoice.invoiceNumber;

      const waText = `✅ Order ${ticket.ticketNumber} delivered! Invoice ${invoice.invoiceNumber} (₹${invoice.grandTotal.toLocaleString("en-IN")}) has been generated and attached for your records.`;
      await dispatchWhatsAppOutbound({
        toPhone: ticket.customerPhone,
        text: waText,
        lastCustomerInboundAt: ticket.lastCustomerInboundAt,
      });
      ticket.messages = [
        ...ticket.messages,
        {
          id: `msg_${Date.now()}`,
          direction: "outbound",
          kind: "invoice_pdf",
          text: `📄 Invoice ${invoice.invoiceNumber} (₹${invoice.grandTotal.toLocaleString("en-IN")}) created, saved in Accounts Ledger & copy sent to customer on WhatsApp.`,
          timestamp: nowIso,
        },
      ];
    }
    ticket.stage = "delivered_invoiced";
  } else if (payload.action === "move_stage") {
    ticket.stage = payload.targetStage;
  } else if (payload.action === "send_whatsapp_reply") {
    const cleanText = payload.text.trim();
    if (cleanText) {
      const dispatch = await dispatchWhatsAppOutbound({
        toPhone: ticket.customerPhone,
        text: cleanText,
        lastCustomerInboundAt: ticket.lastCustomerInboundAt,
      });
      ticket.messages = [
        ...ticket.messages,
        {
          id: `msg_${Date.now()}`,
          direction: "outbound",
          kind: "owner_reply",
          text: `${cleanText} (${dispatch.deliveredViaMetaApi ? "Sent via Meta API" : "Logged in Sandbox"})`,
          timestamp: nowIso,
        },
      ];
    }
  }

  ticket.updatedAt = nowIso;
  db.tickets[idx] = ticket;
  writeWaOpsDb(db);
  return ticket;
}
