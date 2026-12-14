"use client";

import { useState } from "react";
import type { SiteBrief, UiLanguage } from "@/types/models";
import { AtelierIndustrialTemplate } from "./templates/AtelierIndustrialTemplate";
import { BazaarClassicTemplate } from "./templates/BazaarClassicTemplate";
import { CorporateEdgeTemplate } from "./templates/CorporateEdgeTemplate";

interface SiteRendererProps {
  siteId: string;
  brief: SiteBrief;
}

export function SiteRenderer({ siteId, brief }: SiteRendererProps) {
  const defaultLang: UiLanguage = brief.language.includes("en") ? "en" : "hi";
  const [lang, setLang] = useState<UiLanguage>(defaultLang);

  if (brief.templateId === "bazaar-classic") {
    return (
      <BazaarClassicTemplate
        siteId={siteId}
        brief={brief}
        lang={lang}
        onToggleLang={setLang}
      />
    );
  }

  if (brief.templateId === "corporate-edge") {
    return (
      <CorporateEdgeTemplate
        siteId={siteId}
        brief={brief}
        lang={lang}
        onToggleLang={setLang}
      />
    );
  }

  return (
    <AtelierIndustrialTemplate
      siteId={siteId}
      brief={brief}
      lang={lang}
      onToggleLang={setLang}
    />
  );
}
