"use client";

import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { resolveHeroBackdropPhoto, resolveProductPhoto } from "@/lib/stock-media";
import type { SiteBrief, UiLanguage } from "@/types/models";
import { EnquiryForm } from "./EnquiryForm";
import {
  HeroVisualShowcase,
  ProductArtworkHeader,
  TradeCharacterCard,
} from "./IndustryVisuals";
import { MarqueeTicker, Reveal } from "./MotionPrimitives";
import { HeroVideoPlayer, type VideoScene } from "./HeroVideoPlayer";
export { HowItWorksBlock, FaqAccordionBlock } from "./RetentionSections";

export function pickLocalized(
  value: unknown,
  lang: UiLanguage,
  fallback = ""
): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const preferred = obj[lang];
    if (typeof preferred === "string" && preferred.trim()) return preferred;
    const alt = obj[lang === "en" ? "hi" : "en"];
    if (typeof alt === "string" && alt.trim()) return alt;
  }
  return fallback;
}

export function buildWhatsappUrl(whatsappDigits: string, text: string): string {
  const digits = whatsappDigits.replace(/\D/g, "");
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(text)}`;
}

export function buildInstagramUrl(handle: string): string {
  const clean = handle.trim().replace(/^@/, "");
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  return `https://instagram.com/${clean}`;
}

export function buildMapsEmbedUrl(
  address: string,
  city: string,
  mapsUrl?: string
): string {
  const query = encodeURIComponent(`${address} ${city}`.trim() || mapsUrl || "India");
  return `https://maps.google.com/maps?q=${query}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

export interface SectionRenderProps {
  siteId: string;
  brief: SiteBrief;
  lang: UiLanguage;
  variant: "industrial" | "bazaar" | "corporate";
}

export function FloatingWhatsAppButton({
  brief,
  lang,
}: {
  brief: SiteBrief;
  lang: UiLanguage;
}) {
  const waHref = buildWhatsappUrl(
    brief.contact.whatsapp,
    brief.contact.whatsappPrefill
  );
  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-xl ring-4 ring-[#25D366]/25 transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#25D366]/45"
    >
      <MessageCircle className="h-5 w-5 fill-current" />
      <span className="hidden sm:inline">
        {lang === "hi" ? "WhatsApp चैट" : "WhatsApp"}
      </span>
    </a>
  );
}

export function HeroSectionBlock({
  content,
  brief,
  lang,
  variant,
}: {
  content: Record<string, unknown>;
  brief: SiteBrief;
  lang: UiLanguage;
  variant: SectionRenderProps["variant"];
}) {
  const businessName = String(content.businessName || "");
  const city = String(content.city || "");
  const logoUrl = typeof content.logoUrl === "string" ? content.logoUrl : null;
  const catalogueUrl =
    typeof content.catalogueUrl === "string" ? content.catalogueUrl : null;

  const headline = pickLocalized(content.headline, lang, businessName);
  const subheadline = pickLocalized(content.subheadline, lang);
  const primaryCta = pickLocalized(content.primaryCta, lang, "WhatsApp Us");
  const secondaryCta = pickLocalized(content.secondaryCta, lang, "Call Now");

  const productsSec = brief.sections.find((s) => s.type === "products");
  const productItems = Array.isArray(productsSec?.content.items)
    ? (productsSec.content.items as Array<Record<string, unknown>>)
    : [];
  const highlightNames = productItems
    .slice(0, 3)
    .map((p, idx) => pickLocalized(p.name, lang, `Item ${idx + 1}`));

  const gallerySec = brief.sections.find((s) => s.type === "gallery");
  const galleryPhotos = Array.isArray(gallerySec?.content.photos)
    ? (gallerySec.content.photos as Array<{ url: string }>).map((p) => p.url)
    : [];
  const heroPhotoUrl = resolveHeroBackdropPhoto(
    galleryPhotos,
    businessName,
    brief.seo.keywords
  );

  const waHref = buildWhatsappUrl(
    brief.contact.whatsapp,
    brief.contact.whatsappPrefill
  );
  const telHref = `tel:${brief.contact.phone.replace(/\s+/g, "")}`;

  const isDarkHero = variant === "industrial";

  return (
    <section
      style={{
        background: isDarkHero
          ? `radial-gradient(circle at 85% 15%, ${brief.palette.accent}38 0%, transparent 46%), linear-gradient(155deg, ${brief.palette.primary} 0%, #050811 100%)`
          : variant === "corporate"
            ? `radial-gradient(circle at 80% 10%, ${brief.palette.accent}1A 0%, transparent 45%), linear-gradient(180deg, #FFFFFF 0%, ${brief.palette.background} 100%)`
            : `radial-gradient(circle at 15% 15%, ${brief.palette.accent}1A 0%, transparent 48%), linear-gradient(180deg, #FFFDF9 0%, ${brief.palette.background} 100%)`,
        color: isDarkHero ? "#FFFFFF" : brief.palette.text,
      }}
      className="relative overflow-hidden border-b border-slate-200/70 py-10 sm:py-16"
    >
      {!isDarkHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(#94a3b8 0.75px, transparent 0.75px)",
            backgroundSize: "20px 20px",
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={businessName}
                    width={52}
                    height={52}
                    className="h-13 w-13 rounded-2xl border border-slate-200/40 bg-white object-contain p-1.5 shadow-sm"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: brief.palette.accent }}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-md"
                  >
                    <Building2 className="h-5 w-5" />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold tracking-tight">
                    {businessName}
                  </span>
                  {city && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isDarkHero
                          ? "bg-white/10 text-white/90"
                          : "bg-slate-900/5 text-slate-700"
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      {city}
                    </span>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <h1
                className={`text-3xl font-extrabold leading-[1.1] tracking-[-0.028em] sm:text-5xl ${
                  variant === "bazaar" ? "font-serif" : ""
                }`}
              >
                {headline}
              </h1>
            </Reveal>

            {subheadline && (
              <Reveal delayMs={140}>
                <p
                  className={`max-w-xl text-sm leading-relaxed sm:text-base ${
                    isDarkHero ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {subheadline}
                </p>
              </Reveal>
            )}

            <Reveal delayMs={200}>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-flex min-h-[48px] items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#25D366]/25 transition hover:-translate-y-0.5 hover:opacity-95"
                >
                  <span
                    aria-hidden="true"
                    className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <MessageCircle className="relative z-10 h-4 w-4 fill-current" />
                  <span className="relative z-10">{primaryCta}</span>
                </a>

                <a
                  href={telHref}
                  style={
                    isDarkHero
                      ? undefined
                      : { backgroundColor: brief.palette.primary, color: "#FFFFFF" }
                  }
                  className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition hover:-translate-y-0.5 ${
                    isDarkHero
                      ? "border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20"
                      : "shadow-md hover:opacity-95"
                  }`}
                >
                  <Phone className="h-4 w-4" />
                  {secondaryCta}
                </a>

                {brief.contact.instagram && (
                  <a
                    href={buildInstagramUrl(brief.contact.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isDarkHero
                        ? "border border-white/20 bg-white/5 text-white hover:bg-white/15"
                        : "border border-slate-200 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
                    }`}
                  >
                    <Instagram className="h-4 w-4 text-pink-500" />
                    Instagram
                  </a>
                )}

                {catalogueUrl && (
                  <a
                    href={catalogueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isDarkHero
                        ? "border border-white/20 bg-white/5 text-white hover:bg-white/15"
                        : "border border-slate-200 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
                    }`}
                  >
                    <FileDown className="h-4 w-4" />
                    {lang === "hi" ? "कैटलॉग PDF" : "Catalogue PDF"}
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          <Reveal delayMs={160} className="lg:col-span-5">
            <HeroVisualShowcase
              businessName={businessName}
              city={city}
              primary={brief.palette.primary}
              accent={brief.palette.accent}
              highlightItems={highlightNames}
              heroPhotoUrl={heroPhotoUrl}
              variant={variant}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function SiteMarqueeBand({
  brief,
  lang,
  dark = false,
}: {
  brief: SiteBrief;
  lang: UiLanguage;
  dark?: boolean;
}) {
  const uspSec = brief.sections.find((s) => s.type === "usp");
  const aboutSec = brief.sections.find((s) => s.type === "about");
  const uspItems = Array.isArray(uspSec?.content.items)
    ? uspSec.content.items.map((x) => pickLocalized(x, lang)).filter(Boolean)
    : [];
  const areas = Array.isArray(aboutSec?.content.serviceAreas)
    ? (aboutSec.content.serviceAreas as string[])
    : [];

  const tickerItems = [...uspItems, ...areas];
  return (
    <MarqueeTicker
      items={tickerItems}
      accentColor={brief.palette.accent}
      dark={dark}
    />
  );
}

export function ProductsSectionBlock({
  content,
  brief,
  lang,
  variant,
}: {
  content: Record<string, unknown>;
  brief: SiteBrief;
  lang: UiLanguage;
  variant: SectionRenderProps["variant"];
}) {
  const heading = pickLocalized(content.heading, lang, "Our Products");
  const ctaLabel = pickLocalized(content.ctaLabel, lang, "Enquire on WhatsApp");
  const items = Array.isArray(content.items)
    ? (content.items as Array<Record<string, unknown>>)
    : [];

  if (items.length === 0) return null;

  return (
    <section id="products" className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <Reveal>
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              style={{ color: brief.palette.accent }}
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {lang === "hi" ? "उत्पाद सूची" : "Product Catalogue"}
            </span>
            <h2
              className={`mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl ${
                variant === "bazaar" ? "font-serif" : ""
              }`}
            >
              {heading}
            </h2>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-xs">
            {items.length} {lang === "hi" ? "विकल्प उपलब्ध" : "offerings"}
          </span>
        </div>
      </Reveal>

      {variant === "corporate" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item, idx) => {
            const name = pickLocalized(item.name, lang, `Product ${idx + 1}`);
            const desc = pickLocalized(item.description, lang);
            const priceOnRequest = Boolean(item.priceOnRequest);
            const priceInr = typeof item.priceInr === "string" ? item.priceInr : "";
            const resolvedPhoto = resolveProductPhoto(
              typeof item.photoUrl === "string" ? item.photoUrl : null,
              name,
              idx
            );
            const waHref = buildWhatsappUrl(
              brief.contact.whatsapp,
              `Namaste, I want price & availability for: ${name}`
            );

            return (
              <Reveal key={String(item.id || idx)} delayMs={idx * 65}>
                <article
                  style={{ borderLeftColor: brief.palette.primary }}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 border-l-4 bg-white p-5 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex gap-4">
                    {resolvedPhoto ? (
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img
                          src={resolvedPhoto}
                          alt={name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                        />
                      </div>
                    ) : (
                      <div
                        style={{
                          backgroundColor: `${brief.palette.primary}10`,
                          color: brief.palette.primary,
                        }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold"
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900">{name}</h3>
                        <span
                          style={{
                            backgroundColor: `${brief.palette.accent}15`,
                            color: brief.palette.accent,
                          }}
                          className="rounded-lg px-2.5 py-1 text-xs font-bold"
                        >
                          {priceOnRequest || !priceInr
                            ? lang === "hi"
                              ? "कीमत पूछताछ पर"
                              : "Price on request"
                            : `₹${priceInr}`}
                        </span>
                      </div>
                      {desc && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {desc}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end border-t border-slate-100 pt-3">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {ctaLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => {
            const name = pickLocalized(item.name, lang, `Product ${idx + 1}`);
            const desc = pickLocalized(item.description, lang);
            const priceOnRequest = Boolean(item.priceOnRequest);
            const priceInr = typeof item.priceInr === "string" ? item.priceInr : "";
            const resolvedPhoto = resolveProductPhoto(
              typeof item.photoUrl === "string" ? item.photoUrl : null,
              name,
              idx
            );
            const waHref = buildWhatsappUrl(
              brief.contact.whatsapp,
              `Namaste, I want price & availability for: ${name}`
            );

            return (
              <Reveal key={String(item.id || idx)} delayMs={idx * 70}>
                <article
                  className={`group flex h-full flex-col justify-between overflow-hidden bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    variant === "bazaar"
                      ? "rounded-3xl border border-amber-200/80"
                      : "rounded-2xl border border-slate-200"
                  }`}
                >
                  <div>
                    {resolvedPhoto ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                        <img
                          src={resolvedPhoto}
                          alt={name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white backdrop-blur-sm">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          style={{ backgroundColor: brief.palette.accent }}
                          className="absolute bottom-3 right-3 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-md"
                        >
                          {priceOnRequest || !priceInr
                            ? lang === "hi"
                              ? "कीमत पूछताछ पर"
                              : "Price on request"
                            : `₹${priceInr}`}
                        </span>
                      </div>
                    ) : (
                      <ProductArtworkHeader
                        primary={brief.palette.primary}
                        accent={brief.palette.accent}
                        label={name}
                        index={idx}
                      />
                    )}

                    <div className="p-5">
                      <h3 className="text-base font-bold leading-snug text-slate-900">
                        {name}
                      </h3>
                      {desc && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {desc}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 px-5 py-3.5">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {ctaLabel}
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function UspSectionBlock({
  content,
  brief,
  lang,
  variant = "industrial",
}: {
  content: Record<string, unknown>;
  brief: SiteBrief;
  lang: UiLanguage;
  variant?: SectionRenderProps["variant"];
}) {
  const heading = pickLocalized(content.heading, lang, "Why Choose Us");
  const items = Array.isArray(content.items) ? content.items : [];
  if (items.length === 0) return null;

  const isDarkBand = variant === "industrial";

  return (
    <section
      style={
        isDarkBand
          ? { backgroundColor: brief.palette.primary, color: "#FFFFFF" }
          : undefined
      }
      className={`py-10 sm:py-14 ${
        isDarkBand ? "" : "border-y border-slate-200/70 bg-white/80"
      }`}
    >
      <div className="mx-auto max-w-5xl px-4">
        <Reveal>
          <div className="mb-6">
            <span
              style={{ color: isDarkBand ? "#FBBF24" : brief.palette.accent }}
              className="text-xs font-bold uppercase tracking-widest"
            >
              {lang === "hi" ? "हमारी विशेषताएं" : "Key Strengths"}
            </span>
            <h2
              className={`mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl ${
                variant === "bazaar" ? "font-serif text-slate-900" : ""
              }`}
            >
              {heading}
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <Reveal key={idx} delayMs={idx * 55}>
              <div
                className={`flex h-full items-start gap-3 rounded-2xl p-4 transition duration-300 hover:-translate-y-0.5 ${
                  isDarkBand
                    ? "border border-white/15 bg-white/5 backdrop-blur-sm hover:bg-white/10"
                    : "border border-slate-200 bg-white shadow-xs hover:border-slate-300 hover:shadow-md"
                }`}
              >
                <div
                  style={{
                    backgroundColor: isDarkBand
                      ? "rgba(255,255,255,0.12)"
                      : `${brief.palette.accent}18`,
                    color: isDarkBand ? "#34D399" : brief.palette.accent,
                  }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                >
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="pt-1 text-sm font-semibold leading-snug">
                  {pickLocalized(item, lang)}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutAndCredentialsBlock({
  aboutContent,
  certContent,
  brief,
  lang,
  variant,
}: {
  aboutContent?: Record<string, unknown>;
  certContent?: Record<string, unknown>;
  brief: SiteBrief;
  lang: UiLanguage;
  variant: SectionRenderProps["variant"];
}) {
  if (!aboutContent && !certContent) return null;

  const heading = pickLocalized(aboutContent?.heading, lang, "About Us");
  const body = pickLocalized(aboutContent?.body, lang);
  const yearEstablished =
    typeof aboutContent?.yearEstablished === "string"
      ? aboutContent.yearEstablished
      : null;
  const moq =
    typeof aboutContent?.minimumOrderQuantity === "string"
      ? aboutContent.minimumOrderQuantity
      : null;
  const serviceAreas = Array.isArray(aboutContent?.serviceAreas)
    ? (aboutContent.serviceAreas as string[])
    : [];

  const certHeading = pickLocalized(
    certContent?.heading,
    lang,
    "Trade & Quality Credentials"
  );
  const certs = Array.isArray(certContent?.certifications)
    ? (certContent.certifications as string[])
    : [];
  const gstin = typeof certContent?.gstin === "string" ? certContent.gstin : null;
  const iecCode =
    typeof certContent?.iecCode === "string" ? certContent.iecCode : null;
  const hasCerts = certs.length > 0 || Boolean(gstin) || Boolean(iecCode);

  return (
    <section id="about" className="mx-auto max-w-5xl px-4 py-10 sm:py-12">
      <div
        className={`grid grid-cols-1 gap-6 ${
          hasCerts ? "lg:grid-cols-12" : ""
        }`}
      >
        {aboutContent && (
          <Reveal className={hasCerts ? "lg:col-span-7" : ""}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <span
                style={{ color: brief.palette.accent }}
                className="text-xs font-bold uppercase tracking-widest"
              >
                {lang === "hi" ? "हमारी कहानी" : "Who We Are"}
              </span>
              <h2
                className={`mt-1 text-2xl font-extrabold tracking-tight text-slate-900 ${
                  variant === "bazaar" ? "font-serif" : ""
                }`}
              >
                {heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {body}
              </p>

              {(yearEstablished || moq) && (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {yearEstablished && (
                    <span className="inline-flex items-center rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800">
                      {lang === "hi"
                        ? `स्थापना: ${yearEstablished}`
                        : `Established ${yearEstablished}`}
                    </span>
                  )}
                  {moq && (
                    <span className="inline-flex items-center rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
                      {lang === "hi" ? `न्यूनतम ऑर्डर: ${moq}` : `MOQ: ${moq}`}
                    </span>
                  )}
                </div>
              )}

              {serviceAreas.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="mb-2 text-xs font-bold text-slate-500">
                    {lang === "hi" ? "सप्लाई और सेवा क्षेत्र" : "Supply & Service Areas"}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {serviceAreas.map((area, i) => (
                      <span
                        key={i}
                        style={{
                          borderColor: `${brief.palette.primary}20`,
                          backgroundColor: `${brief.palette.primary}08`,
                        }}
                        className="rounded-full border px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        )}

        {hasCerts && (
          <Reveal delayMs={100} className="lg:col-span-5">
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {certHeading}
                </h3>
              </div>

              <div className="mt-5 space-y-3">
                {gstin && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      GSTIN Verified Registration
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                      {gstin}
                    </div>
                  </div>
                )}

                {iecCode && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Import Export Code (IEC)
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                      {iecCode}
                    </div>
                  </div>
                )}

                {certs.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs font-bold text-emerald-950"
                  >
                    <Award className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function GallerySectionBlock({
  content,
  lang,
  variant = "industrial",
}: {
  content: Record<string, unknown>;
  lang: UiLanguage;
  variant?: SectionRenderProps["variant"];
}) {
  const heading = pickLocalized(content.heading, lang, "Gallery");
  const photos = Array.isArray(content.photos)
    ? (content.photos as Array<{ id?: string; url: string; caption?: string }>)
    : [];
  if (photos.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
      <Reveal>
        <h2
          className={`mb-5 text-2xl font-extrabold tracking-tight text-slate-900 ${
            variant === "bazaar" ? "font-serif" : ""
          }`}
        >
          {heading}
        </h2>
      </Reveal>
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
        {photos.map((photo, idx) => (
          <Reveal key={photo.id || idx} delayMs={idx * 60}>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
              <img
                src={photo.url}
                alt={photo.caption || `Business photo ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function EnquiryAndMapBlocks({
  siteId,
  brief,
  lang,
  enquiryContent,
  mapContent,
}: {
  siteId: string;
  brief: SiteBrief;
  lang: UiLanguage;
  enquiryContent?: Record<string, unknown>;
  mapContent?: Record<string, unknown>;
}) {
  const heroSec = brief.sections.find((s) => s.type === "hero");
  const bizName = String(heroSec?.content.businessName || brief.seo.title);

  const enquiryHeading = pickLocalized(
    enquiryContent?.heading,
    lang,
    lang === "hi" ? "पूछताछ भेजें" : "Send an Enquiry"
  );
  const submitLabel = pickLocalized(
    enquiryContent?.submitLabel,
    lang,
    lang === "hi" ? "कोटेशन मंगाएं" : "Send Enquiry"
  );
  const mapHeading = pickLocalized(
    mapContent?.heading,
    lang,
    lang === "hi" ? "हमारा स्थान" : "Visit or Contact Us"
  );
  const address = String(mapContent?.address || brief.contact.address);
  const city = String(mapContent?.city || "");
  const mapsUrl =
    String(mapContent?.mapsUrl || brief.contact.mapsUrl || "") ||
    `https://maps.google.com/?q=${encodeURIComponent(`${address} ${city}`)}`;

  const waHref = buildWhatsappUrl(
    brief.contact.whatsapp,
    brief.contact.whatsappPrefill
  );

  const productsSec = brief.sections.find((s) => s.type === "products");
  const productNames = Array.isArray(productsSec?.content.items)
    ? (productsSec.content.items as Array<Record<string, unknown>>)
        .map((p, i) => pickLocalized(p.name, lang, `Product ${i + 1}`))
        .filter(Boolean)
    : [];

  return (
    <section id="contact" className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:py-12">
      <Reveal>
        <TradeCharacterCard
          businessName={bizName}
          whatsappHref={waHref}
          lang={lang}
          accentColor={brief.palette.accent}
        />
      </Reveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <EnquiryForm
            siteId={siteId}
            lang={lang}
            heading={enquiryHeading}
            submitLabel={submitLabel}
            accentColor={brief.palette.accent}
            productNames={productNames}
          />
        </Reveal>

        <Reveal delayMs={90} className="lg:col-span-6">
          <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">{mapHeading}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{address}</p>

              <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <iframe
                  title="Business Location Map"
                  src={buildMapsEmbedUrl(address, city, mapsUrl)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                <MapPin className="h-4 w-4 text-rose-600" />
                {lang === "hi" ? "Google Maps में खोलें" : "Directions"}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <a
                href={`tel:${brief.contact.phone.replace(/\s+/g, "")}`}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Phone className="h-4 w-4" />
                {brief.contact.phone}
              </a>

              {brief.contact.email && (
                <a
                  href={`mailto:${brief.contact.email}`}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Mail className="h-4 w-4" />
                  {brief.contact.email}
                </a>
              )}

              {brief.contact.instagram && (
                <a
                  href={buildInstagramUrl(brief.contact.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-semibold text-pink-800 hover:bg-pink-100"
                >
                  <Instagram className="h-4 w-4" />
                  {brief.contact.instagram}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function WelcomeVideoSectionBlock({
  content,
  brief,
  lang,
  dark = false,
}: {
  content: Record<string, unknown>;
  brief: SiteBrief;
  lang: UiLanguage;
  dark?: boolean;
}) {
  const title = pickLocalized(content.title, lang, "30-Second Business Tour");
  const subtitle = pickLocalized(content.subtitle, lang);
  const durationSeconds =
    typeof content.durationSeconds === "number" ? content.durationSeconds : 30;
  const videoUrl = typeof content.videoUrl === "string" ? content.videoUrl : null;
  const scenes = Array.isArray(content.scenes)
    ? (content.scenes as VideoScene[])
    : [];
  const waHref = buildWhatsappUrl(
    brief.contact.whatsapp,
    brief.contact.whatsappPrefill
  );

  return (
    <HeroVideoPlayer
      title={title}
      subtitle={subtitle}
      durationSeconds={durationSeconds}
      videoUrl={videoUrl}
      scenes={scenes}
      whatsappHref={waHref}
      accentColor={brief.palette.accent}
      primaryColor={brief.palette.primary}
      lang={lang}
      dark={dark}
    />
  );
}
