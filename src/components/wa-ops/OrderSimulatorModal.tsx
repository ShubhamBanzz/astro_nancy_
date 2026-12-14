"use client";

import React, { useState } from "react";
import {
  FileAudio,
  FileImage,
  FileVideo,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

interface OrderSimulatorModalProps {
  hasGeminiKey: boolean;
  onClose: () => void;
  onCreated: (ticketId: string) => void;
}

const PRESETS = [
  {
    label: "Hinglish Bakery Order",
    customerName: "Priya Malhotra",
    customerPhone: "+91 98114 77290",
    textMessage:
      "Bhaiya kal shaam 4 baje tak Vasant Kunj C-9 mein 2 kg eggless pineapple cake aur 24 chocolate cupcakes bhej dena. Urgent birthday order hai, advance UPI bhej rahi hun.",
  },
  {
    label: "B2B Hardware / Spares",
    customerName: "Aggarwal Sanitary & Pipes",
    customerPhone: "+91 98730 11220",
    customerGstin: "07AABCA7710M1Z2",
    textMessage:
      "25 pcs CPVC Elbow 1 inch, 12 pcs Brass Ball Valve 1 inch, and 4 boxes PTFE Tape. Deliver at Bawana Industrial Sector 3 today. Need GST bill.",
  },
  {
    label: "Custom Boutique Alteration",
    customerName: "Neha Kapoor",
    customerPhone: "+91 99581 44019",
    textMessage:
      "3 sets Banarasi Silk Lehenga packaging boxes + 50 pcs custom gold hang tags for Friday delivery at South Ex Part 2.",
  },
];

export function OrderSimulatorModal({
  hasGeminiKey,
  onClose,
  onCreated,
}: OrderSimulatorModalProps) {
  const [customerName, setCustomerName] = useState("Priya Malhotra");
  const [customerPhone, setCustomerPhone] = useState("+91 98114 77290");
  const [customerGstin, setCustomerGstin] = useState("");
  const [textMessage, setTextMessage] = useState(PRESETS[0].textMessage);
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("customerName", customerName);
      formData.append("customerPhone", customerPhone);
      if (customerGstin.trim()) formData.append("customerGstin", customerGstin);
      formData.append("textMessage", textMessage);
      for (const file of files) {
        formData.append("files", file);
      }

      const res = await fetch("/api/wa-ops/tickets", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ticket?: { id: string };
        error?: string;
      };
      if (!res.ok || !json.ticket) {
        throw new Error(json.error || "Failed creating ticket");
      }
      onCreated(json.ticket.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed ingesting order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Simulate / Upload Inbound WhatsApp Order
              </h2>
              <p className="text-xs text-slate-500">
                {hasGeminiKey
                  ? "Live Gemini Multimodal AI active (reads text, voice notes, handwritten photos & video)"
                  : "Smart local parser active (add GEMINI_API_KEY in .env.local for live audio/image/video AI)"}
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

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Quick Presets */}
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Quick Indian SMB Test Scenarios
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setCustomerName(p.customerName);
                    setCustomerPhone(p.customerPhone);
                    setCustomerGstin(p.customerGstin ?? "");
                    setTextMessage(p.textMessage);
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Customer Name
              </label>
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Number
              </label>
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Customer GSTIN (Opt.)
              </label>
              <input
                value={customerGstin}
                placeholder="07AABCA..."
                onChange={(e) => setCustomerGstin(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              WhatsApp Text / Caption (Hindi, Hinglish, or English)
            </label>
            <textarea
              rows={3}
              value={textMessage}
              onChange={(e) => setTextMessage(e.target.value)}
              placeholder="Paste customer WhatsApp message or leave empty if uploading voice note / handwritten parchi..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Multimodal file upload */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Attach Voice Note, Handwritten Parchi Photo, Video, or PDF (Max
              12MB)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40">
              <Upload className="mb-1.5 h-6 w-6 text-slate-400" />
              <span className="text-xs font-semibold text-slate-700">
                Click to attach Audio (.mp3/.ogg/.wav), Image (.jpg/.png), or
                Video (.mp4)
              </span>
              <input
                type="file"
                multiple
                accept="audio/*,image/*,video/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const chosen = Array.from(e.target.files ?? []);
                  setFiles((prev) => [...prev, ...chosen]);
                }}
              />
            </label>

            {files.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {files.map((f, i) => (
                  <span
                    key={`${f.name}-${i}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {f.type.startsWith("audio/") && (
                      <FileAudio className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                    {f.type.startsWith("image/") && (
                      <FileImage className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    {f.type.startsWith("video/") && (
                      <FileVideo className="h-3.5 w-3.5 text-purple-600" />
                    )}
                    {f.name}
                    <button
                      type="button"
                      onClick={() =>
                        setFiles((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> AI Extracting
                  Order...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Create AI Ticket on Board
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
