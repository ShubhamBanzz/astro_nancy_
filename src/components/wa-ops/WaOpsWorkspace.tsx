"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Kanban,
  Loader2,
  MessageSquare,
  Mic,
  Plug,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Video,
  Wallet,
} from "lucide-react";
import { AccountsLedgerView } from "@/components/wa-ops/AccountsLedgerView";
import { ConnectorSettingsModal } from "@/components/wa-ops/ConnectorSettingsModal";
import { OrderSimulatorModal } from "@/components/wa-ops/OrderSimulatorModal";
import { TicketDetailModal } from "@/components/wa-ops/TicketDetailModal";
import {
  KANBAN_STAGES,
  STAGE_META,
  type InvoiceRecord,
  type KanbanStage,
  type LedgerEntry,
  type MediaType,
  type MerchantSettings,
  type OrderTicket,
} from "@/types/wa-ops";

interface WaOpsApiResponse {
  merchant: MerchantSettings;
  tickets: OrderTicket[];
  invoices: InvoiceRecord[];
  ledger: LedgerEntry[];
  envStatus: {
    hasGeminiKey: boolean;
    hasWhatsAppApi: boolean;
    hasRazorpay: boolean;
  };
}

export function WaOpsWorkspace() {
  const [data, setData] = useState<WaOpsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"board" | "accounts">("board");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<"all" | MediaType>("all");
  const [draggedTicketId, setDraggedTicketId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<KanbanStage | null>(null);
  const [busyTicketId, setBusyTicketId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchBoard = useCallback(async () => {
    try {
      const res = await fetch("/api/wa-ops/tickets", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as WaOpsApiResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const handleTicketAction = async (
    ticketId: string,
    payload: Record<string, unknown>,
    toastLabel?: string,
  ) => {
    setBusyTicketId(ticketId);
    try {
      const res = await fetch(`/api/wa-ops/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Action failed");
      }
      const updated = (await res.json()) as {
        ticket: OrderTicket;
        invoices: InvoiceRecord[];
        ledger: LedgerEntry[];
        merchant: MerchantSettings;
      };
      setData((prev) =>
        prev
          ? {
              ...prev,
              merchant: updated.merchant,
              invoices: updated.invoices,
              ledger: updated.ledger,
              tickets: prev.tickets.map((t) =>
                t.id === updated.ticket.id ? updated.ticket : t,
              ),
            }
          : prev,
      );
      if (toastLabel) showToast(toastLabel);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusyTicketId(null);
    }
  };

  const handleQuickStageAdvance = async (
    e: React.MouseEvent,
    ticket: OrderTicket,
  ) => {
    e.stopPropagation();
    if (ticket.stage === "ai_draft") {
      await handleTicketAction(
        ticket.id,
        { action: "request_advance_upi" },
        `Advance UPI notification sent to ${ticket.customerName}`,
      );
    } else if (ticket.stage === "advance_requested") {
      await handleTicketAction(
        ticket.id,
        { action: "confirm_payment", method: "upi_link" },
        `Advance verified for ${ticket.ticketNumber} → Moved to In Progress`,
      );
    } else if (ticket.stage === "in_progress") {
      await handleTicketAction(
        ticket.id,
        { action: "request_balance_upi" },
        `Balance UPI notification pushed for ${ticket.ticketNumber}`,
      );
    } else if (ticket.stage === "balance_due") {
      if (ticket.balanceDue > 0) {
        await handleTicketAction(
          ticket.id,
          { action: "confirm_payment", method: "upi_link" },
          `Full payment verified for ${ticket.ticketNumber} → Dispatched`,
        );
      } else {
        await handleTicketAction(
          ticket.id,
          { action: "dispatch_delivery", deliveryPartner: "Porter / Self Rider" },
          `Delivery dispatched for ${ticket.ticketNumber}`,
        );
      }
    } else if (ticket.stage === "out_for_delivery") {
      await handleTicketAction(
        ticket.id,
        { action: "mark_delivered_and_invoice" },
        `Delivered! GST Invoice generated, stored in Accounts & sent on WhatsApp`,
      );
    }
  };

  const handleDropOnStage = async (targetStage: KanbanStage) => {
    setDragOverStage(null);
    if (!draggedTicketId || !data) return;
    const ticket = data.tickets.find((t) => t.id === draggedTicketId);
    setDraggedTicketId(null);
    if (!ticket || ticket.stage === targetStage) return;

    if (targetStage === "advance_requested" && ticket.stage === "ai_draft") {
      await handleTicketAction(
        ticket.id,
        { action: "request_advance_upi" },
        `Advance UPI link pushed for ${ticket.ticketNumber}`,
      );
    } else if (targetStage === "delivered_invoiced") {
      await handleTicketAction(
        ticket.id,
        { action: "mark_delivered_and_invoice" },
        `Invoice generated & saved to Accounts for ${ticket.ticketNumber}`,
      );
    } else {
      await handleTicketAction(
        ticket.id,
        { action: "move_stage", targetStage },
        `Moved ${ticket.ticketNumber} → ${STAGE_META[targetStage].shortLabel}`,
      );
    }
  };

  const handleResetDemo = async () => {
    setLoading(true);
    const res = await fetch("/api/wa-ops/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_demo" }),
    });
    if (res.ok) {
      await fetchBoard();
      showToast("Demo board reset with sample WhatsApp orders");
    } else {
      setLoading(false);
    }
  };

  const filteredTickets = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.tickets.filter((t) => {
      const matchesChannel =
        channelFilter === "all" || t.sourceChannels.includes(channelFilter);
      if (!matchesChannel) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.customerPhone.includes(q) ||
        t.aiSummary.toLowerCase().includes(q)
      );
    });
  }, [data, searchQuery, channelFilter]);

  const selectedTicket = useMemo(
    () => data?.tickets.find((t) => t.id === selectedTicketId) ?? null,
    [data, selectedTicketId],
  );

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          <span className="text-sm font-semibold text-slate-700">
            Loading WhatsApp Business OS...
          </span>
        </div>
      </div>
    );
  }

  const activePipelineValue = data.tickets
    .filter((t) => t.stage !== "delivered_invoiced")
    .reduce((s, t) => s + t.grandTotal, 0);
  const totalCollected = data.tickets.reduce((s, t) => s + t.amountPaid, 0);
  const totalReceivable = data.tickets.reduce((s, t) => s + t.balanceDue, 0);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                  WhatsApp Ops OS
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  MVP Live
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {data.merchant.businessName} • {data.merchant.whatsappDisplayNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("board")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === "board"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Kanban className="h-3.5 w-3.5" /> Kanban Board
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("accounts")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  activeTab === "accounts"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Accounts &amp;
                Invoices ({data.invoices.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plug className="h-3.5 w-3.5 text-indigo-600" /> Connector &amp; UPI
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              title="Reset sample orders"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>

            <button
              type="button"
              onClick={() => setShowSimulator(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" /> New WhatsApp Order (AI)
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Active Orders
            </p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {data.tickets.filter((t) => t.stage !== "delivered_invoiced").length}{" "}
              <span className="text-xs font-medium text-slate-500">
                (₹{activePipelineValue.toLocaleString("en-IN")})
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              UPI / Cash Collected
            </p>
            <p className="mt-1 text-xl font-extrabold text-emerald-700">
              ₹{totalCollected.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Pending Balance Due
            </p>
            <p className="mt-1 text-xl font-extrabold text-amber-700">
              ₹{totalReceivable.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Invoices Issued &amp; Filed
            </p>
            <p className="mt-1 text-xl font-extrabold text-indigo-700">
              {data.invoices.length}
            </p>
          </div>
        </div>

        {activeTab === "board" ? (
          <>
            {/* Filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search order #, customer, item summary..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: "all", label: "All Media" },
                    { key: "audio", label: "Voice Notes" },
                    { key: "image", label: "Photos / Parchi" },
                    { key: "video", label: "Videos" },
                    { key: "text", label: "Text" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setChannelFilter(f.key)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      channelFilter === f.key
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6-Column Kanban Board */}
            <div className="flex gap-4 overflow-x-auto pb-4">
              {KANBAN_STAGES.map((stage) => {
                const meta = STAGE_META[stage];
                const colTickets = filteredTickets.filter(
                  (t) => t.stage === stage,
                );
                const isOver = dragOverStage === stage;

                return (
                  <div
                    key={stage}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverStage(stage);
                    }}
                    onDragLeave={() => setDragOverStage(null)}
                    onDrop={() => handleDropOnStage(stage)}
                    className={`flex min-w-[285px] max-w-[310px] flex-1 flex-col rounded-2xl border border-t-4 bg-slate-50/90 transition ${
                      meta.accentClass
                    } ${
                      isOver
                        ? "border-indigo-400 ring-2 ring-indigo-200"
                        : "border-slate-200"
                    }`}
                  >
                    {/* Column Header */}
                    <div className="border-b border-slate-200 bg-white/80 px-3.5 py-3 rounded-t-xl">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-extrabold text-slate-900">
                          {meta.label}
                        </h3>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {colTickets.length}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {meta.description}
                      </p>
                    </div>

                    {/* Cards */}
                    <div className="flex-1 space-y-3 p-3">
                      {colTickets.map((ticket) => {
                        const isBusy = busyTicketId === ticket.id;
                        return (
                          <div
                            key={ticket.id}
                            draggable
                            onDragStart={() => setDraggedTicketId(ticket.id)}
                            onDragEnd={() => {
                              setDraggedTicketId(null);
                              setDragOverStage(null);
                            }}
                            onClick={() => setSelectedTicketId(ticket.id)}
                            className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-300 hover:shadow-md"
                          >
                            {/* Top Row */}
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                                {ticket.ticketNumber}
                              </span>
                              <div className="flex items-center gap-1">
                                {ticket.sourceChannels.map((ch) => (
                                  <span
                                    key={ch}
                                    title={`Received via ${ch}`}
                                    className="rounded bg-indigo-50 p-1 text-indigo-600"
                                  >
                                    {ch === "audio" && (
                                      <Mic className="h-3 w-3" />
                                    )}
                                    {ch === "image" && (
                                      <ImageIcon className="h-3 w-3" />
                                    )}
                                    {ch === "video" && (
                                      <Video className="h-3 w-3" />
                                    )}
                                    {ch === "text" && (
                                      <MessageSquare className="h-3 w-3" />
                                    )}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Customer */}
                            <h4 className="truncate text-sm font-bold text-slate-900">
                              {ticket.customerName}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {ticket.customerPhone} • {ticket.items.length} item
                              {ticket.items.length === 1 ? "" : "s"}
                            </p>

                            {/* AI Summary */}
                            <div className="mt-2.5 rounded-lg bg-slate-50 p-2 text-[11px] leading-relaxed text-slate-700 border border-slate-100">
                              <span className="mr-1 inline-flex items-center gap-0.5 font-bold text-indigo-700">
                                <Sparkles className="h-2.5 w-2.5" /> AI:
                              </span>
                              <span className="line-clamp-3">
                                {ticket.aiSummary}
                              </span>
                            </div>

                            {/* Money Row */}
                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                              <div>
                                <div className="font-extrabold text-slate-900">
                                  ₹{ticket.grandTotal.toLocaleString("en-IN")}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  Paid: ₹
                                  {ticket.amountPaid.toLocaleString("en-IN")}
                                </div>
                              </div>
                              {ticket.balanceDue > 0 ? (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                  Due ₹
                                  {ticket.balanceDue.toLocaleString("en-IN")}
                                </span>
                              ) : (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                                  Settled
                                </span>
                              )}
                            </div>

                            {/* Quick Action Button */}
                            {meta.nextActionLabel ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={(e) =>
                                  handleQuickStageAdvance(e, ticket)
                                }
                                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-indigo-600 disabled:opacity-50"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <>
                                    <Wallet className="h-3 w-3" />
                                    {meta.nextActionLabel}
                                    <ArrowRight className="h-3 w-3" />
                                  </>
                                )}
                              </button>
                            ) : (
                              ticket.invoiceNumber && (
                                <a
                                  href={`/api/wa-ops/tickets/${ticket.id}/invoice`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                  <FileText className="h-3 w-3" /> Invoice{" "}
                                  {ticket.invoiceNumber}
                                </a>
                              )
                            )}
                          </div>
                        );
                      })}

                      {colTickets.length === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-400">
                          Drop tickets here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <AccountsLedgerView
            invoices={data.invoices}
            ledger={data.ledger}
          />
        )}
      </main>

      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          gstEnabled={data.merchant.gstEnabled}
          onClose={() => setSelectedTicketId(null)}
          onAction={handleTicketAction}
        />
      )}

      {showSimulator && (
        <OrderSimulatorModal
          hasGeminiKey={data.envStatus.hasGeminiKey}
          onClose={() => setShowSimulator(false)}
          onCreated={async (ticketId) => {
            setShowSimulator(false);
            await fetchBoard();
            setSelectedTicketId(ticketId);
            showToast("New WhatsApp order parsed by AI & added to Kanban!");
          }}
        />
      )}

      {showSettings && (
        <ConnectorSettingsModal
          merchant={data.merchant}
          envStatus={data.envStatus}
          onClose={() => setShowSettings(false)}
          onSave={async (updated) => {
            const res = await fetch("/api/wa-ops/settings", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(updated),
            });
            if (res.ok) {
              await fetchBoard();
              showToast("Merchant UPI & WhatsApp settings saved");
            }
          }}
        />
      )}
    </div>
  );
}
