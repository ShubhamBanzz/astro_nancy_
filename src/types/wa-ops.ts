import { z } from "zod";

export const KANBAN_STAGES = [
  "ai_draft",
  "advance_requested",
  "in_progress",
  "balance_due",
  "out_for_delivery",
  "delivered_invoiced",
] as const;

export type KanbanStage = (typeof KANBAN_STAGES)[number];

export const STAGE_META: Record<
  KanbanStage,
  {
    label: string;
    shortLabel: string;
    description: string;
    accentClass: string;
    badgeClass: string;
    nextActionLabel?: string;
  }
> = {
  ai_draft: {
    label: "1. New Order (AI Draft)",
    shortLabel: "AI Draft",
    description: "Parsed from WhatsApp text, voice, image, or video",
    accentClass: "border-t-indigo-500",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    nextActionLabel: "Request Advance UPI",
  },
  advance_requested: {
    label: "2. Advance UPI Sent",
    shortLabel: "Adv. Pending",
    description: "Awaiting customer advance payment via UPI",
    accentClass: "border-t-amber-500",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    nextActionLabel: "Confirm Advance Paid",
  },
  in_progress: {
    label: "3. Preparing / Packed",
    shortLabel: "In Progress",
    description: "Advance received; order under preparation",
    accentClass: "border-t-sky-500",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    nextActionLabel: "Request Balance UPI",
  },
  balance_due: {
    label: "4. Ready / Full Payment",
    shortLabel: "Balance Due",
    description: "Ready for dispatch; collecting balance payment",
    accentClass: "border-t-purple-500",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    nextActionLabel: "Dispatch Delivery",
  },
  out_for_delivery: {
    label: "5. Out for Delivery",
    shortLabel: "Out for Delivery",
    description: "Dispatched via local rider or courier",
    accentClass: "border-t-orange-500",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    nextActionLabel: "Mark Delivered & Invoice",
  },
  delivered_invoiced: {
    label: "6. Delivered & Invoiced",
    shortLabel: "Invoiced",
    description: "Invoice saved to Accounts & copy sent on WhatsApp",
    accentClass: "border-t-emerald-500",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

export const OrderLineItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  qty: z.number().positive(),
  unit: z.string().default("pcs"),
  unitPrice: z.number().nonnegative(),
  gstRate: z.number().min(0).max(28).default(18),
  confidence: z.enum(["high", "medium", "low"]).default("high"),
  note: z.string().optional(),
});

export type OrderLineItem = z.infer<typeof OrderLineItemSchema>;

export const MediaTypeSchema = z.enum([
  "text",
  "audio",
  "image",
  "video",
  "document",
]);

export type MediaType = z.infer<typeof MediaTypeSchema>;

export interface TicketMediaAttachment {
  id: string;
  type: MediaType;
  fileName: string;
  mimeType: string;
  url?: string;
  durationSec?: number;
  caption?: string;
  aiNotes?: string;
}

export interface ChatThreadMessage {
  id: string;
  direction: "inbound" | "outbound";
  kind:
    | "customer_message"
    | "upi_request"
    | "payment_receipt"
    | "delivery_update"
    | "invoice_pdf"
    | "owner_reply";
  text: string;
  mediaType?: MediaType;
  mediaUrl?: string;
  timestamp: string;
  waMessageId?: string;
}

export interface PaymentRecord {
  id: string;
  ticketId: string;
  type: "advance" | "balance" | "full";
  amount: number;
  status: "pending" | "paid" | "failed";
  method: "upi_link" | "upi_qr" | "cash_manual";
  upiUri: string;
  referenceId: string;
  createdAt: string;
  paidAt?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  ticketId: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  customerGstin?: string;
  deliveryAddress: string;
  items: OrderLineItem[];
  subtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
  amountPaid: number;
  issuedAt: string;
  sentToWhatsAppAt?: string;
  postedToAccounts: boolean;
}

export interface LedgerEntry {
  id: string;
  date: string;
  type: "advance_receipt" | "balance_receipt" | "sales_invoice";
  ticketNumber: string;
  invoiceNumber?: string;
  partyName: string;
  debit: number;
  credit: number;
  taxComponent: number;
  mode: string;
  notes: string;
}

export interface OrderTicket {
  id: string;
  ticketNumber: string;
  stage: KanbanStage;
  customerName: string;
  customerPhone: string;
  customerGstin?: string;
  deliveryAddress: string;
  requestedDeliveryDate?: string;
  languageDetected: string;
  aiSummary: string;
  aiTranscriptOrOcr: string;
  aiConfidence: number;
  sourceChannels: MediaType[];
  items: OrderLineItem[];
  attachments: TicketMediaAttachment[];
  messages: ChatThreadMessage[];
  payments: PaymentRecord[];
  advancePercent: number;
  advanceAmount: number;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  deliveryPartner?: string;
  trackingCode?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  createdAt: string;
  updatedAt: string;
  lastCustomerInboundAt: string;
}

export interface MerchantSettings {
  businessName: string;
  ownerName: string;
  whatsappDisplayNumber: string;
  upiVpa: string;
  gstin: string;
  stateName: string;
  defaultAdvancePercent: number;
  gstEnabled: boolean;
  invoicePrefix: string;
  nextInvoiceSeq: number;
  nextTicketSeq: number;
}

export interface WaOpsDatabase {
  merchant: MerchantSettings;
  tickets: OrderTicket[];
  invoices: InvoiceRecord[];
  ledger: LedgerEntry[];
}
