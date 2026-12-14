"use client";

import type { SiteBrief, UiLanguage } from "@/types/models";
import {
  AboutAndCredentialsBlock,
  buildWhatsappUrl,
  EnquiryAndMapBlocks,
  FaqAccordionBlock,
  FloatingWhatsAppButton,
  GallerySectionBlock,
  HeroSectionBlock,
  HowItWorksBlock,
  ProductsSectionBlock,
  SiteMarqueeBand,
  UspSectionBlock,
  WelcomeVideoSectionBlock,
} from "../SectionLibrary";

interface TemplateProps {
  siteId: string;
  brief: SiteBrief;
  lang: UiLanguage;
  onToggleLang?: (lang: UiLanguage) => void;
}

/**
 * Template 3: Veritas B2B (corporate-edge)
 * Crisp Swiss-grid B2B/importer layout with 30s tour, numbered product spec cards, and FAQs.
 */
export function CorporateEdgeTemplate({
  siteId,
  brief,
  lang,
  onToggleLang,
}: TemplateProps) {
  const hero = brief.sections.find((s) => s.type === "hero");
  const videoWelcome = brief.sections.find((s) => s.type === "video_welcome");
  const about = brief.sections.find((s) => s.type === "about");
  const products = brief.sections.find((s) => s.type === "products");
  const howItWorks = brief.sections.find((s) => s.type === "how_it_works");
  const usp = brief.sections.find((s) => s.type === "usp");
  const faq = brief.sections.find((s) => s.type === "faq");
  const certs = brief.sections.find((s) => s.type === "certifications");
  const gallery = brief.sections.find((s) => s.type === "gallery");
  const enquiry = brief.sections.find((s) => s.type === "enquiry");
  const map = brief.sections.find((s) => s.type === "map");

  const bizName = String(hero?.content.businessName || brief.seo.title);
  const waHref = buildWhatsappUrl(
    brief.contact.whatsapp,
    brief.contact.whatsappPrefill
  );

  return (
    <div
      style={{ backgroundColor: brief.palette.background, color: brief.palette.text }}
      className="min-h-screen pb-20"
    >
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3.5">
          <span
            style={{ color: brief.palette.primary }}
            className="truncate text-sm font-extrabold tracking-tight sm:text-base"
          >
            {bizName}
          </span>
          <div className="flex shrink-0 items-center gap-2.5 text-xs font-semibold text-slate-700 sm:gap-3">
            {videoWelcome && (
              <a href="#welcome-video" className="hidden sm:inline hover:text-slate-900">
                {lang === "hi" ? "वीडियो" : "30s Tour"}
              </a>
            )}
            <a href="#about" className="hidden sm:inline hover:text-slate-900">
              {lang === "hi" ? "कंपनी परिचय" : "Company"}
            </a>
            <a href="#products" className="hidden sm:inline hover:text-slate-900">
              {lang === "hi" ? "उत्पाद" : "Products"}
            </a>
            <a
              href="#contact"
              style={{ backgroundColor: brief.palette.primary }}
              className="whitespace-nowrap rounded-xl px-3 py-1.5 font-bold text-white shadow-xs"
            >
              {lang === "hi" ? "कोटेशन लें" : "Get Quote"}
            </a>
            {brief.language.length > 1 && onToggleLang && (
              <button
                type="button"
                onClick={() => onToggleLang(lang === "en" ? "hi" : "en")}
                className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800"
              >
                {lang === "en" ? "हिंदी" : "EN"}
              </button>
            )}
          </div>
        </div>
      </header>

      {hero && (
        <HeroSectionBlock
          content={hero.content}
          brief={brief}
          lang={lang}
          variant="corporate"
        />
      )}

      <SiteMarqueeBand brief={brief} lang={lang} />

      {videoWelcome && (
        <WelcomeVideoSectionBlock
          content={videoWelcome.content}
          brief={brief}
          lang={lang}
        />
      )}

      <AboutAndCredentialsBlock
        aboutContent={about?.content}
        certContent={certs?.content}
        brief={brief}
        lang={lang}
        variant="corporate"
      />

      {products && (
        <ProductsSectionBlock
          content={products.content}
          brief={brief}
          lang={lang}
          variant="corporate"
        />
      )}

      {howItWorks && (
        <HowItWorksBlock
          content={howItWorks.content}
          accentColor={brief.palette.accent}
          primaryColor={brief.palette.primary}
          lang={lang}
        />
      )}

      {usp && (
        <UspSectionBlock
          content={usp.content}
          brief={brief}
          lang={lang}
          variant="corporate"
        />
      )}

      {gallery && (
        <GallerySectionBlock
          content={gallery.content}
          lang={lang}
          variant="corporate"
        />
      )}

      {faq && (
        <FaqAccordionBlock
          content={faq.content}
          whatsappHref={waHref}
          accentColor={brief.palette.accent}
          lang={lang}
        />
      )}

      <EnquiryAndMapBlocks
        siteId={siteId}
        brief={brief}
        lang={lang}
        enquiryContent={enquiry?.content}
        mapContent={map?.content}
      />

      <footer
        style={{ backgroundColor: brief.palette.primary }}
        className="py-8 text-center text-xs text-white/80"
      >
        <div className="mx-auto max-w-5xl px-4">
          © {new Date().getFullYear()} {bizName} • {brief.contact.address}
        </div>
      </footer>

      <FloatingWhatsAppButton brief={brief} lang={lang} />
    </div>
  );
}
