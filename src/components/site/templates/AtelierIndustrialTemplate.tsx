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
 * Template 1: Apex Forge (atelier-industrial)
 * Bold dark-editorial hero, 30s welcome video reel, dark USP band, retention FAQs.
 */
export function AtelierIndustrialTemplate({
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
      <nav
        style={{ backgroundColor: `${brief.palette.primary}F2` }}
        className="border-b border-white/10 text-white backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5">
          <span className="truncate text-sm font-extrabold tracking-tight sm:text-base">
            {bizName}
          </span>
          <div className="flex shrink-0 items-center gap-3 text-xs font-semibold sm:gap-4">
            {videoWelcome && (
              <a href="#welcome-video" className="hidden sm:inline text-white/80 hover:text-white">
                {lang === "hi" ? "वीडियो" : "30s Tour"}
              </a>
            )}
            <a href="#products" className="hidden sm:inline text-white/80 hover:text-white">
              {lang === "hi" ? "उत्पाद" : "Products"}
            </a>
            <a href="#about" className="hidden sm:inline text-white/80 hover:text-white">
              {lang === "hi" ? "परिचय" : "About"}
            </a>
            <a
              href="#contact"
              style={{ backgroundColor: brief.palette.accent }}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 font-bold text-white shadow-xs"
            >
              {lang === "hi" ? "संपर्क" : "Get Quote"}
            </a>
            {brief.language.length > 1 && onToggleLang && (
              <button
                type="button"
                onClick={() => onToggleLang(lang === "en" ? "hi" : "en")}
                className="rounded-lg border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold"
              >
                {lang === "en" ? "हिंदी" : "EN"}
              </button>
            )}
          </div>
        </div>
      </nav>

      {hero && (
        <HeroSectionBlock
          content={hero.content}
          brief={brief}
          lang={lang}
          variant="industrial"
        />
      )}

      <SiteMarqueeBand brief={brief} lang={lang} dark />

      {videoWelcome && (
        <WelcomeVideoSectionBlock
          content={videoWelcome.content}
          brief={brief}
          lang={lang}
          dark
        />
      )}

      {products && (
        <ProductsSectionBlock
          content={products.content}
          brief={brief}
          lang={lang}
          variant="industrial"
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
          variant="industrial"
        />
      )}

      <AboutAndCredentialsBlock
        aboutContent={about?.content}
        certContent={certs?.content}
        brief={brief}
        lang={lang}
        variant="industrial"
      />

      {gallery && (
        <GallerySectionBlock
          content={gallery.content}
          lang={lang}
          variant="industrial"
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
        className="border-t border-white/10 py-8 text-center text-xs text-white/75"
      >
        <div className="mx-auto max-w-5xl px-4">
          © {new Date().getFullYear()} {bizName} • {brief.contact.address}
        </div>
      </footer>

      <FloatingWhatsAppButton brief={brief} lang={lang} />
    </div>
  );
}
