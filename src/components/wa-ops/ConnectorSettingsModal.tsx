"use client";

import React, { useState } from "react";
import { CheckCircle2, Plug, Save, X } from "lucide-react";
import type { MerchantSettings } from "@/types/wa-ops";

interface ConnectorSettingsModalProps {
  merchant: MerchantSettings;
  envStatus: {
    hasGeminiKey: boolean;
    hasWhatsAppApi: boolean;
    hasRazorpay: boolean;
  };
  onClose: () => void;
  onSave: (updated: Partial<MerchantSettings>) => Promise<void>;
}

export function ConnectorSettingsModal({
  merchant,
  envStatus,
  onClose,
  onSave,
}: ConnectorSettingsModalProps) {
  const [form, setForm] = useState({
    businessName: merchant.businessName,
    ownerName: merchant.ownerName,
    whatsappDisplayNumber: merchant.whatsappDisplayNumber,
    upiVpa: merchant.upiVpa,
    gstin: merchant.gstin,
    stateName: merchant.stateName,
    defaultAdvancePercent: merchant.defaultAdvancePercent,
    gstEnabled: merchant.gstEnabled,
    invoicePrefix: merchant.invoicePrefix,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Plug className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                WhatsApp Connector, UPI &amp; GST Settings
              </h2>
              <p className="text-xs text-slate-500">
                Configure your live webhook, UPI merchant VPA, and billing rules
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* Connector Readiness Status */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Integration Status (Configured via .env.local)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
              <div className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-slate-200">
                <CheckCircle2
                  className={`h-4 w-4 ${envStatus.hasGeminiKey ? "text-emerald-600" : "text-amber-500"}`}
                />
                <div>
                  <div className="font-semibold">Gemini Multimodal</div>
                  <div className="text-[11px] text-slate-500">
                    {envStatus.hasGeminiKey ? "Live API Active" : "Local Fallback"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-slate-200">
                <CheckCircle2
                  className={`h-4 w-4 ${envStatus.hasWhatsAppApi ? "text-emerald-600" : "text-amber-500"}`}
                />
                <div>
                  <div className="font-semibold">Meta Cloud API</div>
                  <div className="text-[11px] text-slate-500">
                    {envStatus.hasWhatsAppApi
                      ? "Connected"
                      : "Webhook Ready (Sim)"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-white p-2.5 border border-slate-200">
                <CheckCircle2
                  className={`h-4 w-4 ${envStatus.hasRazorpay ? "text-emerald-600" : "text-amber-500"}`}
                />
                <div>
                  <div className="font-semibold">UPI Gateway</div>
                  <div className="text-[11px] text-slate-500">
                    {envStatus.hasRazorpay ? "Razorpay Live" : "Direct UPI DeepLink"}
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
              <strong>Meta Webhook Callback URL:</strong>{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-900">
                /api/wa-ops/webhook
              </code>{" "}
              (Verify Token:{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-900">
                dhanvera_wa_verify
              </code>
              )
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Business Name
              </label>
              <input
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Owner Name
              </label>
              <input
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Merchant UPI ID (VPA)
              </label>
              <input
                value={form.upiVpa}
                onChange={(e) => setForm({ ...form, upiVpa: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Business Number
              </label>
              <input
                value={form.whatsappDisplayNumber}
                onChange={(e) =>
                  setForm({ ...form, whatsappDisplayNumber: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                GSTIN
              </label>
              <input
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Default Advance (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.defaultAdvancePercent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultAdvancePercent: Number(e.target.value) || 0,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Invoice Series Prefix
              </label>
              <input
                value={form.invoicePrefix}
                onChange={(e) =>
                  setForm({ ...form, invoicePrefix: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                id="gst-toggle"
                type="checkbox"
                checked={form.gstEnabled}
                onChange={(e) =>
                  setForm({ ...form, gstEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              <label
                htmlFor="gst-toggle"
                className="text-sm font-semibold text-slate-700"
              >
                Enable GST Tax Calculation
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <Save className="h-4 w-4" /> Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
