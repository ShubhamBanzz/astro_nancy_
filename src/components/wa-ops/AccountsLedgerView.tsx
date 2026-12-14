"use client";

import React from "react";
import { Download, ExternalLink, FileSpreadsheet, FileText } from "lucide-react";
import type { InvoiceRecord, LedgerEntry } from "@/types/wa-ops";

interface AccountsLedgerViewProps {
  invoices: InvoiceRecord[];
  ledger: LedgerEntry[];
}

export function AccountsLedgerView({
  invoices,
  ledger,
}: AccountsLedgerViewProps) {
  const totalInvoiced = invoices.reduce((s, i) => s + i.grandTotal, 0);
  const totalCollected = ledger.reduce((s, l) => s + l.credit, 0);
  const totalGst = invoices.reduce((s, i) => s + i.totalTax, 0);

  const exportCsv = () => {
    const header = [
      "Date",
      "Type",
      "Ticket",
      "Invoice No",
      "Party Name",
      "Debit (Billed)",
      "Credit (Received)",
      "GST Component",
      "Mode",
      "Notes",
    ];
    const rows = ledger.map((e) => [
      new Date(e.date).toISOString(),
      e.type,
      e.ticketNumber,
      e.invoiceNumber ?? "",
      `"${e.partyName.replace(/"/g, '""')}"`,
      e.debit.toFixed(2),
      e.credit.toFixed(2),
      e.taxComponent.toFixed(2),
      `"${e.mode.replace(/"/g, '""')}"`,
      `"${e.notes.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `whatsapp-ops-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Accounts, Invoices &amp; GST Ledger
          </h2>
          <p className="text-xs text-slate-500">
            Every UPI payment and delivered-order invoice is automatically
            posted here for your CA / Tally export.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
        >
          <Download className="h-4 w-4" /> Export Tally / CA CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Total Billed (Invoices)
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ₹{totalInvoiced.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {invoices.length} GST invoice{invoices.length === 1 ? "" : "s"} issued
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Total UPI / Cash Collected
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            ₹{totalCollected.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Auto-reconciled advances &amp; balances
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Output GST Liability
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-700">
            ₹{totalGst.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            CGST + SGST + IGST breakup stored
          </p>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">
          <FileText className="h-4 w-4 text-emerald-600" />
          Generated GST Invoices (Stored in Accounts + Sent on WhatsApp)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Invoice #</th>
                <th className="px-4 py-2.5">Order Ref</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5 text-right">Taxable</th>
                <th className="px-4 py-2.5 text-right">GST</th>
                <th className="px-4 py-2.5 text-right">Grand Total</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {inv.invoiceNumber}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{inv.ticketNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-800">
                      {inv.customerName}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {inv.customerPhone}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    ₹{inv.subtotal.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    ₹{inv.totalTax.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900">
                    ₹{inv.grandTotal.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={`/api/wa-ops/tickets/${inv.ticketId}/invoice`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      Open PDF <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-slate-400"
                  >
                    No invoices generated yet. Mark any delivered order to
                    auto-issue an invoice.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Accounts Ledger Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">
          <FileSpreadsheet className="h-4 w-4 text-indigo-600" />
          Accounts Transaction Ledger
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Order / Invoice</th>
                <th className="px-4 py-2.5">Party</th>
                <th className="px-4 py-2.5">Mode / UTR</th>
                <th className="px-4 py-2.5 text-right">Billed (Dr)</th>
                <th className="px-4 py-2.5 text-right">Received (Cr)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-slate-500">
                    {new Date(row.date).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    {row.ticketNumber}
                    {row.invoiceNumber ? ` • ${row.invoiceNumber}` : ""}
                  </td>
                  <td className="px-4 py-2.5 text-slate-700">{row.partyName}</td>
                  <td className="px-4 py-2.5 text-slate-600">{row.mode}</td>
                  <td className="px-4 py-2.5 text-right font-medium text-slate-800">
                    {row.debit > 0 ? `₹${row.debit.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-emerald-700">
                    {row.credit > 0
                      ? `₹${row.credit.toLocaleString("en-IN")}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
