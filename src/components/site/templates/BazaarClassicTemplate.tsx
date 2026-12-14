"use client";

import { Phone } from "lucide-react";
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
 * Template 2: Swadeshi Luxe (bazaar-classic)
 * Warm ivory storefront with serif editorial headings, 30s welcome reel, and buyer FAQs.
 */
export function BazaarClassicTemplate({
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
      style={{ backgroundColor: "#FFFDF9", color: brief.palette.text }}
      className="min-h-screen pb-20"
    >
      <div style={{ backgroundColor: brief.palette.accent }} className="text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5 text-xs font-bold">
          <a
            href={`tel:${brief.contact.phone.replace(/\s+/g, "")}`}
            className="inline-flex items-center gap-1.5"
          >
            <Phone className="h-3.5 w-3.5" />
            {brief.contact.phone}
          </a>
          <div className="flex items-center gap-3">
            <a href="#products" className="hover:underline">
              {lang === "hi" ? "उत्पाद सूची" : "Catalogue"}
            </a>
            {brief.language.length > 1 && onToggleLang && (
              <button
                type="button"
                onClick={() => onToggleLang(lang === "en" ? "hi" : "en")}
                className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold"
              >
                {lang === "en" ? "हिंदी" : "EN"}
              </button>
            )}
          </div>
        </div>
      </div>

      {hero && (
        <HeroSectionBlock
          content={hero.content}
          brief={brief}
          lang={lang}
          variant="bazaar"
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

      {usp && (
        <UspSectionBlock
          content={usp.content}
          brief={brief}
          lang={lang}
          variant="bazaar"
        />
      )}

      {products && (
        <ProductsSectionBlock
          content={products.content}
          brief={brief}
          lang={lang}
          variant="bazaar"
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

      {gallery && (
        <GallerySectionBlock
          content={gallery.content}
          lang={lang}
          variant="bazaar"
        />
      )}

      <AboutAndCredentialsBlock
        aboutContent={about?.content}
        certContent={certs?.content}
        brief={brief}
        lang={lang}
        variant="bazaar"
      />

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

      <footer className="border-t border-amber-200/70 bg-amber-50/40 py-8 text-center text-xs text-slate-600">
        <div className="mx-auto max-w-5xl px-4">
          {bizName} • {brief.contact.address}
        </div>
      </footer>

      <FloatingWhatsAppButton brief={brief} lang={lang} />
    </div>
  );
}
