import type {
  InvoiceRecord,
  LedgerEntry,
  MerchantSettings,
  OrderTicket,
  PaymentRecord,
} from "@/types/wa-ops";

export function buildUpiUri(params: {
  upiVpa: string;
  businessName: string;
  amount: number;
  note: string;
}): string {
  const cleanAmount = Math.max(1, Math.round(params.amount * 100) / 100).toFixed(2);
  const query = new URLSearchParams({
    pa: params.upiVpa,
    pn: params.businessName,
    am: cleanAmount,
    cu: "INR",
    tn: params.note.slice(0, 50),
  });
  return `upi://pay?${query.toString()}`;
}

export async function createPaymentRequestRecord(params: {
  ticket: OrderTicket;
  merchant: MerchantSettings;
  type: "advance" | "balance" | "full";
  amount: number;
}): Promise<PaymentRecord> {
  const { ticket, merchant, type, amount } = params;
  const cleanAmount = Math.max(1, Math.round(amount * 100) / 100);
  const note = `${ticket.ticketNumber} ${type === "advance" ? "Advance" : type === "balance" ? "Balance" : "Full"}`;
  let upiUri = buildUpiUri({
    upiVpa: merchant.upiVpa,
    businessName: merchant.businessName,
    amount: cleanAmount,
    note,
  });
  let referenceId = `UPI-${type.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-6)}`;

  // Optional live Razorpay Payment Link creation if configured
  const rzpKey = process.env.RAZORPAY_KEY_ID?.trim();
  const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (rzpKey && rzpSecret) {
    try {
      const auth = Buffer.from(`${rzpKey}:${rzpSecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/payment_links", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: Math.round(cleanAmount * 100),
          currency: "INR",
          accept_partial: false,
          description: `${merchant.businessName} — ${note}`,
          customer: {
            name: ticket.customerName,
            contact: ticket.customerPhone,
          },
          notify: { sms: false, email: false },
          reference_id: `${ticket.ticketNumber}_${type}_${Date.now()}`,
          upi_link: true,
        }),
      });
      if (rzpRes.ok) {
        const data = (await rzpRes.json()) as {
          id?: string;
          short_url?: string;
        };
        if (data.short_url) {
          upiUri = data.short_url;
        }
        if (data.id) {
          referenceId = data.id;
        }
      }
    } catch (err) {
      console.warn("[wa-ops/upi] Razorpay link fallback to direct UPI URI:", err);
    }
  }

  return {
    id: `pay_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ticketId: ticket.id,
    type,
    amount: cleanAmount,
    status: "pending",
    method: "upi_link",
    upiUri,
    referenceId,
    createdAt: new Date().toISOString(),
  };
}

export function generateInvoiceAndLedger(params: {
  ticket: OrderTicket;
  merchant: MerchantSettings;
}): {
  invoice: InvoiceRecord;
  ledgerEntry: LedgerEntry;
  nextInvoiceSeq: number;
} {
  const { ticket, merchant } = params;
  const seq = merchant.nextInvoiceSeq;
  const paddedSeq = String(seq).padStart(4, "0");
  const invoiceNumber = `${merchant.invoicePrefix}/${paddedSeq}`;
  const issuedAt = new Date().toISOString();

  // Intra-state split (CGST + SGST) vs Inter-state (IGST) based on GSTIN state prefix if present
  const merchantStateCode = merchant.gstin.slice(0, 2);
  const customerStateCode = ticket.customerGstin?.slice(0, 2);
  const isInterState =
    Boolean(merchantStateCode && customerStateCode) &&
    merchantStateCode !== customerStateCode;

  const totalTax = merchant.gstEnabled ? ticket.taxTotal : 0;
  const cgstAmount = isInterState ? 0 : Math.round((totalTax / 2) * 100) / 100;
  const sgstAmount = isInterState
    ? 0
    : Math.round((totalTax - cgstAmount) * 100) / 100;
  const igstAmount = isInterState ? totalTax : 0;

  const invoice: InvoiceRecord = {
    id: `inv_${seq}_${Date.now()}`,
    invoiceNumber,
    ticketId: ticket.id,
    ticketNumber: ticket.ticketNumber,
    customerName: ticket.customerName,
    customerPhone: ticket.customerPhone,
    customerGstin: ticket.customerGstin,
    deliveryAddress: ticket.deliveryAddress,
    items: ticket.items,
    subtotal: ticket.subtotal,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTax,
    grandTotal: ticket.grandTotal,
    amountPaid: ticket.amountPaid,
    issuedAt,
    sentToWhatsAppAt: issuedAt,
    postedToAccounts: true,
  };

  const ledgerEntry: LedgerEntry = {
    id: `led_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    date: issuedAt,
    type: "sales_invoice",
    ticketNumber: ticket.ticketNumber,
    invoiceNumber,
    partyName: ticket.customerName,
    debit: ticket.grandTotal,
    credit: 0,
    taxComponent: totalTax,
    mode: merchant.gstEnabled ? "GST Tax Invoice" : "Bill of Supply",
    notes: "Auto-generated on delivery, saved to Accounts & PDF sent on WhatsApp",
  };

  return {
    invoice,
    ledgerEntry,
    nextInvoiceSeq: seq + 1,
  };
}
