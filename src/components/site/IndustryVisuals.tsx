"use client";

import {
  Building2,
  CheckCircle2,
  Layers,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { STOCK_IMAGES } from "@/lib/stock-media";

interface VisualProps {
  primary: string;
  accent: string;
  secondary?: string;
  label?: string;
  index?: number;
}

/**
 * Fallback architectural artwork when neither uploaded photo nor stock photo matches.
 */
export function ProductArtworkHeader({
  primary,
  accent,
  label = "",
  index = 0,
}: VisualProps) {
  const lower = label.toLowerCase();
  const isSteelOrMetal =
    lower.includes("steel") ||
    lower.includes("tmt") ||
    lower.includes("pipe") ||
    lower.includes("sheet") ||
    lower.includes("angle") ||
    lower.includes("beam") ||
    lower.includes("coil") ||
    lower.includes("sariya") ||
    lower.includes("iron");

  const Icon = isSteelOrMetal
    ? Layers
    : index % 3 === 0
      ? Package
      : index % 3 === 1
        ? ShieldCheck
        : Truck;

  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${primary} 0%, ${primary}E6 55%, ${accent}CC 130%)`,
      }}
      className="relative flex aspect-[16/10] w-full items-end overflow-hidden p-4 text-white"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${index}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="white"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${index})`} />
      </svg>

      <div className="relative z-10 flex w-full items-center justify-between gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-sm">
          <Icon className="h-5 w-5 text-white" />
        </div>
        <span className="rounded-full border border-white/25 bg-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white/95 backdrop-blur-sm">
          #{String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

/**
 * Modern tech Hero Showcase featuring real business photography, floating glassmorphic
 * product chips, and our 3D tech trade character avatar.
 */
export function HeroVisualShowcase({
  businessName,
  city,
  primary,
  accent,
  highlightItems,
  heroPhotoUrl,
  variant,
}: {
  businessName: string;
  city: string;
  primary: string;
  accent: string;
  highlightItems: string[];
  heroPhotoUrl?: string | null;
  variant: "industrial" | "bazaar" | "corporate";
}) {
  const backdropUrl = heroPhotoUrl || STOCK_IMAGES.heroSteel;

  return (
    <div className="relative mx-auto max-w-md lg:max-w-none">
      {/* Ambient Accent Aura */}
      <div
        style={{ backgroundColor: accent }}
        className="pointer-events-none absolute -inset-3 rounded-[2rem] opacity-20 blur-2xl"
      />

      {/* Main Photorealistic Showcase Card */}
      <div
        className={`relative overflow-hidden rounded-3xl shadow-2xl ${
          variant === "industrial"
            ? "border border-white/15 bg-slate-900"
            : "border border-slate-200/90 bg-white"
        }`}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <img
            src={backdropUrl}
            alt={businessName}
            className="h-full w-full object-cover transition duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />

          {/* Floating Top Badge */}
          <div className="animate-float-slow absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/70 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {city || "Verified Supplier"}
          </div>

          {/* Floating Bottom Product Pills + 3D Character Avatar */}
          <div className="absolute inset-x-3.5 bottom-3.5 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {highlightItems.slice(0, 3).map((item, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-300" />
                  <span className="max-w-[160px] truncate">{item}</span>
                </span>
              ))}
            </div>

            {/* 3D Tech Character Mini Trade Desk Card */}
            <div className="animate-float-reverse flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-950/75 p-2.5 text-white backdrop-blur-md">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-amber-400/40 bg-slate-900">
                <img
                  src={STOCK_IMAGES.techCharacter}
                  alt="Direct Trade Desk"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  Direct WhatsApp Quote Desk
                </div>
                <div className="truncate text-xs font-semibold text-white/95">
                  {businessName}
                </div>
              </div>
              <div
                style={{ backgroundColor: primary }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 text-emerald-400"
              >
                <MessageCircle className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TradeCharacterCard({
  businessName,
  whatsappHref,
  lang,
  accentColor,
}: {
  businessName: string;
  whatsappHref: string;
  lang: "en" | "hi";
  accentColor: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-5 text-white shadow-xl">
      <div
        style={{ backgroundColor: accentColor }}
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-20 blur-2xl"
      />
      <div className="relative z-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <div className="animate-float-slow relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-slate-800 shadow-lg">
          <img
            src={STOCK_IMAGES.techCharacter}
            alt="Trade Support Character"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
            <Building2 className="h-3 w-3" />
            {lang === "hi" ? "त्वरित कोटेशन सहायता" : "Fast Trade Desk"}
          </div>
          <h3 className="text-base font-extrabold leading-snug">
            {lang === "hi"
              ? `${businessName} से सीधे जुड़ें`
              : `Need today's rate from ${businessName}?`}
          </h3>
          <p className="text-xs text-slate-300">
            {lang === "hi"
              ? "WhatsApp पर तुरंत स्टॉक और रेट की जानकारी पाएं।"
              : "Tap below to request bulk stock availability & latest rates directly on WhatsApp."}
          </p>
        </div>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:scale-[1.02] sm:w-auto"
        >
          <MessageCircle className="h-4 w-4 fill-current" />
          {lang === "hi" ? "WhatsApp करें" : "Chat Now"}
        </a>
      </div>
    </div>
  );
}
