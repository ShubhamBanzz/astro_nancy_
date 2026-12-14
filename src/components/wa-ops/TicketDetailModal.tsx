"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Truck,
  Video,
  Wallet,
  X,
} from "lucide-react";
import {
  KANBAN_STAGES,
  STAGE_META,
  type OrderLineItem,
  type OrderTicket,
} from "@/types/wa-ops";

interface TicketDetailModalProps {
  ticket: OrderTicket;
  gstEnabled: boolean;
  onClose: () => void;
  onAction: (ticketId: string, payload: Record<string, unknown>) => Promise<void>;
}

export function TicketDetailModal({
  ticket,
  gstEnabled,
  onClose,
  onAction,
}: TicketDetailModalProps) {
  const [items, setItems] = useState<OrderLineItem[]>(ticket.items);
  const [address, setAddress] = useState(ticket.deliveryAddress);
  const [customerName, setCustomerName] = useState(ticket.customerName);
  const [customerGstin, setCustomerGstin] = useState(ticket.customerGstin ?? "");
  const [advancePercent, setAdvancePercent] = useState(ticket.advancePercent);
  const [deliveryPartner, setDeliveryPartner] = useState(
    ticket.deliveryPartner ?? "Porter / Self Rider",
  );
  const [trackingCode, setTrackingCode] = useState(ticket.trackingCode ?? "");
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  // Sync local draft if ticket refreshes from server
  React.useEffect(() => {
    setItems(ticket.items);
    setAddress(ticket.deliveryAddress);
    setCustomerName(ticket.customerName);
    setCustomerGstin(ticket.customerGstin ?? "");
    setAdvancePercent(ticket.advancePercent);
    setDeliveryPartner(ticket.deliveryPartner ?? "Porter / Self Rider");
    setTrackingCode(ticket.trackingCode ?? "");
  }, [ticket]);

  const draftSubtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  const draftTax = gstEnabled
    ? items.reduce((sum, i) => sum + (i.qty * i.unitPrice * i.gstRate) / 100, 0)
    : 0;
  const draftGrandTotal = Math.round((draftSubtotal + draftTax) * 100) / 100;
  const draftAdvance =
    Math.round(((draftGrandTotal * advancePercent) / 100) * 100) / 100;
  const draftBalance = Math.max(
    0,
    Math.round((draftGrandTotal - ticket.amountPaid) * 100) / 100,
  );

  const hasUnsavedChanges =
    JSON.stringify(items) !== JSON.stringify(ticket.items) ||
    address !== ticket.deliveryAddress ||
    customerName !== ticket.customerName ||
    customerGstin !== (ticket.customerGstin ?? "") ||
    advancePercent !== ticket.advancePercent;

  const runAction = async (payload: Record<string, unknown>) => {
    setBusy(true);
    try {
      await onAction(ticket.id, payload);
    } finally {
      setBusy(false);
    }
  };

  const saveEditsIfNeeded = async () => {
    if (!hasUnsavedChanges) return;
    await onAction(ticket.id, {
      action: "update_details",
      customerName,
      customerGstin,
      deliveryAddress: address,
      advancePercent,
      items,
    });
  };

  const handlePrimaryAction = async (actionPayload: Record<string, unknown>) => {
    setBusy(true);
    try {
      await saveEditsIfNeeded();
      await onAction(ticket.id, actionPayload);
    } finally {
      setBusy(false);
    }
  };

  const pendingPayment = ticket.payments.find((p) => p.status === "pending");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
              {ticket.ticketNumber}
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {ticket.customerName}
              </h2>
              <p className="text-xs text-slate-500">
                {ticket.customerPhone} • {ticket.languageDetected} •{" "}
                {Math.round(ticket.aiConfidence * 100)}% AI confidence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={ticket.stage}
              disabled={busy}
              onChange={(e) =>
                runAction({ action: "move_stage", targetStage: e.target.value })
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${STAGE_META[ticket.stage].badgeClass}`}
            >
              {KANBAN_STAGES.map((st) => (
                <option key={st} value={st}>
                  {STAGE_META[st].label}
                </option>
              ))}
            </select>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
              aria-label="Close ticket modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left 7 columns: AI summary, media, items, chat */}
          <div className="space-y-5 border-b border-slate-200 p-5 lg:col-span-7 lg:border-r lg:border-b-0">
            {/* AI Executive Summary */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                  AI Summarized Order Brief
                </div>
                <div className="flex items-center gap-1.5">
                  {ticket.sourceChannels.map((ch) => (
                    <span
                      key={ch}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-indigo-700 shadow-2xs"
                    >
                      {ch === "audio" && <Mic className="h-3 w-3" />}
                      {ch === "image" && <ImageIcon className="h-3 w-3" />}
                      {ch === "video" && <Video className="h-3 w-3" />}
                      {ch === "text" && <MessageSquare className="h-3 w-3" />}
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm font-medium text-slate-800">
                {ticket.aiSummary}
              </p>
              <details className="mt-2.5 text-xs text-slate-600">
                <summary className="cursor-pointer font-semibold text-indigo-700 hover:underline">
                  View Full Voice Transcript / Parchi OCR / Video Breakdown
                </summary>
                <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-indigo-100 bg-white p-3 font-sans text-xs leading-relaxed text-slate-700">
                  {ticket.aiTranscriptOrOcr}
                </pre>
              </details>
            </div>

            {/* Media Attachments */}
            {ticket.attachments.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  WhatsApp Media Evidence ({ticket.attachments.length})
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {ticket.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span className="truncate">{att.fileName}</span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] uppercase">
                          {att.type}
                        </span>
                      </div>
                      {att.url && att.type === "image" && (
                        <img
                          src={att.url}
                          alt={att.fileName}
                          className="max-h-44 w-full rounded-lg border border-slate-200 object-contain bg-white"
                        />
                      )}
                      {att.url && att.type === "audio" && (
                        <audio controls className="mt-1 w-full">
                          <source src={att.url} type={att.mimeType} />
                        </audio>
                      )}
                      {att.url && att.type === "video" && (
                        <video
                          controls
                          className="mt-1 max-h-44 w-full rounded-lg bg-black"
                        >
                          <source src={att.url} type={att.mimeType} />
                        </video>
                      )}
                      {!att.url && (
                        <p className="text-xs text-slate-500">
                          {att.aiNotes ||
                            (att.durationSec
                              ? `Duration: ${att.durationSec}s (Seeded demo media)`
                              : "Sample attachment metadata")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Editable Order Line Items */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Order Items &amp; Pricing
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => [
                        ...prev,
                        {
                          id: `itm_${Date.now()}`,
                          name: "New Item",
                          qty: 1,
                          unit: "pcs",
                          unitPrice: 100,
                          gstRate: 18,
                          confidence: "high",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Item
                  </button>
                  {hasUnsavedChanges && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handlePrimaryAction({ action: "update_details" })}
                      className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Save Changes
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Item</th>
                      <th className="w-16 px-2 py-2 font-semibold">Qty</th>
                      <th className="w-20 px-2 py-2 font-semibold">Unit</th>
                      <th className="w-24 px-2 py-2 font-semibold">Rate (₹)</th>
                      {gstEnabled && (
                        <th className="w-16 px-2 py-2 font-semibold">GST%</th>
                      )}
                      <th className="w-24 px-2 py-2 text-right font-semibold">
                        Line Total
                      </th>
                      <th className="w-8 px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => {
                      const lineNet = item.qty * item.unitPrice;
                      const lineTotal = gstEnabled
                        ? lineNet * (1 + item.gstRate / 100)
                        : lineNet;
                      return (
                        <tr
                          key={item.id}
                          className={
                            item.confidence === "low" ? "bg-amber-50/60" : "bg-white"
                          }
                        >
                          <td className="px-3 py-2">
                            <input
                              value={item.name}
                              onChange={(e) => {
                                const next = [...items];
                                next[idx] = { ...item, name: e.target.value };
                                setItems(next);
                              }}
                              className="w-full rounded border border-transparent px-1.5 py-1 font-medium text-slate-900 focus:border-indigo-300 focus:bg-white focus:outline-none"
                            />
                            {item.note && (
                              <p className="mt-0.5 flex items-center gap-1 px-1.5 text-[11px] text-amber-700">
                                <AlertTriangle className="h-3 w-3 shrink-0" />
                                {item.note}
                              </p>
                            )}
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0.1}
                              step="any"
                              value={item.qty}
                              onChange={(e) => {
                                const next = [...items];
                                next[idx] = {
                                  ...item,
                                  qty: Math.max(0.1, Number(e.target.value) || 0),
                                };
                                setItems(next);
                              }}
                              className="w-full rounded border border-slate-200 px-1.5 py-1 text-right"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              value={item.unit}
                              onChange={(e) => {
                                const next = [...items];
                                next[idx] = { ...item, unit: e.target.value };
                                setItems(next);
                              }}
                              className="w-full rounded border border-slate-200 px-1.5 py-1"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={item.unitPrice}
                              onChange={(e) => {
                                const next = [...items];
                                next[idx] = {
                                  ...item,
                                  unitPrice: Math.max(0, Number(e.target.value) || 0),
                                };
                                setItems(next);
                              }}
                              className="w-full rounded border border-slate-200 px-1.5 py-1 text-right"
                            />
                          </td>
                          {gstEnabled && (
                            <td className="px-2 py-2">
                              <select
                                value={item.gstRate}
                                onChange={(e) => {
                                  const next = [...items];
                                  next[idx] = {
                                    ...item,
                                    gstRate: Number(e.target.value),
                                  };
                                  setItems(next);
                                }}
                                className="w-full rounded border border-slate-200 px-1 py-1"
                              >
                                {[0, 5, 12, 18, 28].map((r) => (
                                  <option key={r} value={r}>
                                    {r}%
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                          <td className="px-2 py-2 text-right font-semibold text-slate-800">
                            ₹{lineTotal.toFixed(0)}
                          </td>
                          <td className="px-2 py-2 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setItems((prev) =>
                                  prev.length > 1
                                    ? prev.filter((p) => p.id !== item.id)
                                    : prev,
                                )
                              }
                              className="text-slate-400 hover:text-rose-600"
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Customer & Delivery Details */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Customer Name
                </label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Customer GSTIN (Optional)
                </label>
                <input
                  value={customerGstin}
                  placeholder="07AABCS..."
                  onChange={(e) => setCustomerGstin(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Delivery Address
                </label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            {/* WhatsApp Activity Thread */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                WhatsApp Thread &amp; System Notifications
              </h3>
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
                {ticket.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[88%] rounded-xl px-3 py-2 text-xs shadow-2xs ${
                      m.direction === "outbound"
                        ? "ml-auto bg-emerald-600 text-white"
                        : "bg-white text-slate-800 border border-slate-200"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        m.direction === "outbound"
                          ? "text-emerald-100"
                          : "text-slate-400"
                      }`}
                    >
                      {new Date(m.timestamp).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!replyText.trim()) return;
                  const txt = replyText;
                  setReplyText("");
                  await runAction({ action: "send_whatsapp_reply", text: txt });
                }}
                className="mt-2 flex gap-2"
              >
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Send a quick WhatsApp message to customer..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Reply
                </button>
              </form>
            </div>
          </div>

          {/* Right 5 columns: Money, UPI Push, Logistics, Invoice */}
          <div className="space-y-5 bg-slate-50/70 p-5 lg:col-span-5">
            {/* Totals Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Wallet className="h-4 w-4 text-emerald-600" /> Payment &amp; Order
                Value
              </h3>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{draftSubtotal.toLocaleString("en-IN")}</span>
                </div>
                {gstEnabled && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST Tax</span>
                    <span>₹{draftTax.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span>₹{draftGrandTotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
                  <span>Advance Required (%)</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={advancePercent}
                      onChange={(e) =>
                        setAdvancePercent(
                          Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                        )
                      }
                      className="w-14 rounded border border-slate-300 px-1.5 py-0.5 text-right text-xs"
                    />
                    <span className="font-semibold text-slate-800">
                      (₹{draftAdvance.toLocaleString("en-IN")})
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-sm font-semibold text-emerald-700">
                  <span>Paid So Far</span>
                  <span>₹{ticket.amountPaid.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-rose-600">
                  <span>Balance Due</span>
                  <span>₹{draftBalance.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {/* Workflow Execution Actions */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Next Execution Step
              </h3>

              {ticket.stage === "ai_draft" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    handlePrimaryAction({ action: "request_advance_upi" })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Wallet className="h-4 w-4" />
                  Confirm &amp; Push Advance UPI (₹
                  {draftAdvance.toLocaleString("en-IN")})
                </button>
              )}

              {pendingPayment && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                    <span>
                      Pending {pendingPayment.type.toUpperCase()} UPI Request
                    </span>
                    <span>₹{pendingPayment.amount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                    <span className="truncate flex-1 font-mono">
                      {pendingPayment.upiUri}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(pendingPayment.upiUri);
                        setCopiedUri(true);
                        setTimeout(() => setCopiedUri(false), 1500);
                      }}
                      className="shrink-0 font-semibold text-indigo-600 hover:underline"
                    >
                      {copiedUri ? "Copied!" : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({
                          action: "confirm_payment",
                          paymentId: pendingPayment.id,
                          method: "upi_link",
                        })
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Simulate UPI Paid Webhook
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({
                          action: "confirm_payment",
                          paymentId: pendingPayment.id,
                          method: "cash_manual",
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Mark Cash / Direct UPI
                    </button>
                  </div>
                </div>
              )}

              {ticket.stage === "in_progress" && (
                <div className="space-y-2">
                  {draftBalance > 0 ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({ action: "request_balance_upi" })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-sm font-bold text-white hover:bg-purple-700"
                    >
                      <Wallet className="h-4 w-4" />
                      Order Ready: Push Balance UPI (₹
                      {draftBalance.toLocaleString("en-IN")})
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({
                          action: "dispatch_delivery",
                          deliveryPartner,
                          trackingCode,
                        })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700"
                    >
                      <Truck className="h-4 w-4" /> Dispatch Delivery
                    </button>
                  )}
                </div>
              )}

              {(ticket.stage === "balance_due" ||
                ticket.stage === "out_for_delivery") && (
                <div className="space-y-2.5 border-t border-slate-100 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        Delivery Partner / Rider
                      </label>
                      <input
                        value={deliveryPartner}
                        onChange={(e) => setDeliveryPartner(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        Tracking / LR Ref
                      </label>
                      <input
                        value={trackingCode}
                        placeholder="PRT-9021"
                        onChange={(e) => setTrackingCode(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {ticket.stage === "balance_due" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({
                          action: "dispatch_delivery",
                          deliveryPartner,
                          trackingCode,
                        })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
                    >
                      <Truck className="h-4 w-4" /> Mark Out for Delivery &amp;
                      Notify
                    </button>
                  )}

                  {ticket.stage === "out_for_delivery" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handlePrimaryAction({
                          action: "mark_delivered_and_invoice",
                        })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Mark Delivered → Create
                      Invoice &amp; Send Copy
                    </button>
                  )}
                </div>
              )}

              {ticket.stage === "delivered_invoiced" && ticket.invoiceNumber && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    Invoice {ticket.invoiceNumber} Generated
                  </div>
                  <p className="text-xs text-emerald-700">
                    Stored in Accounts Ledger and PDF copy sent to{" "}
                    {ticket.customerPhone} on WhatsApp.
                  </p>
                  <a
                    href={`/api/wa-ops/tickets/${ticket.id}/invoice`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <FileText className="h-4 w-4" /> View / Print GST Invoice
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Payment History */}
            {ticket.payments.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Payment Log
                </h3>
                <div className="space-y-2">
                  {ticket.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold capitalize text-slate-800">
                          {p.type} ({p.method.replace("_", " ")})
                        </span>
                        <div className="text-[11px] text-slate-500">
                          Ref: {p.referenceId}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">
                          ₹{p.amount.toLocaleString("en-IN")}
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            p.status === "paid"
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
