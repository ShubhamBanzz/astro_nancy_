import { NextRequest, NextResponse } from "next/server";
import { readWaOpsDb } from "@/server/wa-ops/store";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const db = readWaOpsDb();
  const ticket = db.tickets.find((t) => t.id === id);
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  const invoice = db.invoices.find(
    (inv) => inv.ticketId === ticket.id || inv.id === ticket.invoiceId,
  );
  if (!invoice) {
    return NextResponse.json(
      { error: "Invoice has not been generated for this ticket yet." },
      { status: 404 },
    );
  }

  if (req.nextUrl.searchParams.get("format") === "json") {
    return NextResponse.json({ merchant: db.merchant, invoice });
  }

  const rowsHtml = invoice.items
    .map((item, index) => {
      const taxable = item.qty * item.unitPrice;
      const taxAmt = db.merchant.gstEnabled ? (taxable * item.gstRate) / 100 : 0;
      const lineTotal = taxable + taxAmt;
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(item.name)}</td>
          <td class="num">${item.qty} ${escapeHtml(item.unit)}</td>
          <td class="num">₹${item.unitPrice.toFixed(2)}</td>
          <td class="num">${db.merchant.gstEnabled ? `${item.gstRate}%` : "0%"}</td>
          <td class="num">₹${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #f8fafc; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px; box-shadow: 0 4px 20px rgba(15,23,42,0.06); }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 24px; }
    .brand h1 { margin: 0 0 6px; font-size: 22px; }
    .muted { color: #475569; font-size: 13px; line-height: 1.5; }
    .badge { display: inline-block; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
    .box h3 { margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; text-align: left; font-size: 14px; }
    th { background: #f1f5f9; font-weight: 600; color: #334155; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .totals { width: 320px; margin-left: auto; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
    .totals-row.grand { border-top: 2px solid #0f172a; margin-top: 6px; padding-top: 10px; font-size: 17px; font-weight: 700; }
    .actions { text-align: center; margin-top: 24px; }
    .btn { background: #0f172a; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; box-shadow: none; } .actions { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div class="brand">
        <h1>${escapeHtml(db.merchant.businessName)}</h1>
        <div class="muted">
          GSTIN: <strong>${escapeHtml(db.merchant.gstin)}</strong> | State: ${escapeHtml(db.merchant.stateName)}<br/>
          WhatsApp: ${escapeHtml(db.merchant.whatsappDisplayNumber)} | UPI: ${escapeHtml(db.merchant.upiVpa)}
        </div>
      </div>
      <div style="text-align:right">
        <div class="badge">TAX INVOICE • PAID &amp; FILED</div>
        <div style="margin-top:8px;font-size:18px;font-weight:700;">${escapeHtml(invoice.invoiceNumber)}</div>
        <div class="muted">Issued: ${new Date(invoice.issuedAt).toLocaleString("en-IN")}</div>
        <div class="muted">Order Ref: ${escapeHtml(invoice.ticketNumber)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <h3>Bill To</h3>
        <strong>${escapeHtml(invoice.customerName)}</strong><br/>
        <span class="muted">${escapeHtml(invoice.customerPhone)}</span><br/>
        ${invoice.customerGstin ? `<span class="muted">GSTIN: ${escapeHtml(invoice.customerGstin)}</span><br/>` : ""}
        <span class="muted">${escapeHtml(invoice.deliveryAddress)}</span>
      </div>
      <div class="box">
        <h3>WhatsApp &amp; Accounts Status</h3>
        <span class="muted">
          • Sent to Customer WhatsApp: <strong>Yes</strong><br/>
          • Saved in Accounts Ledger: <strong>${invoice.postedToAccounts ? "Posted" : "Pending"}</strong><br/>
          • Amount Settled: <strong>₹${invoice.amountPaid.toLocaleString("en-IN")}</strong>
        </span>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Item Description</th>
          <th class="num">Qty</th>
          <th class="num">Rate</th>
          <th class="num">GST</th>
          <th class="num">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Taxable Subtotal</span><span>₹${invoice.subtotal.toFixed(2)}</span></div>
      ${
        invoice.igstAmount > 0
          ? `<div class="totals-row"><span>IGST</span><span>₹${invoice.igstAmount.toFixed(2)}</span></div>`
          : `<div class="totals-row"><span>CGST</span><span>₹${invoice.cgstAmount.toFixed(2)}</span></div>
             <div class="totals-row"><span>SGST</span><span>₹${invoice.sgstAmount.toFixed(2)}</span></div>`
      }
      <div class="totals-row grand"><span>Grand Total</span><span>₹${invoice.grandTotal.toFixed(2)}</span></div>
      <div class="totals-row" style="color:#047857;"><span>Paid via UPI / Cash</span><span>₹${invoice.amountPaid.toFixed(2)}</span></div>
    </div>

    <div class="actions">
      <button class="btn" onclick="window.print()">Print / Save PDF Invoice</button>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
