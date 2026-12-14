export const STOCK_IMAGES = {
  heroSteel: "/images/stock/steel-hero.jpg",
  tmtBars: "/images/stock/tmt-bars.jpg",
  msPipes: "/images/stock/ms-pipes.jpg",
  steelBeams: "/images/stock/steel-beams.jpg",
  roofingSheets: "/images/stock/roofing-sheets.jpg",
  steelCoils: "/images/stock/steel-coils.jpg",
  techCharacter: "/images/stock/tech-character-trade.jpg",
} as const;

/**
 * Resolves a business-appropriate photograph when the owner hasn't uploaded
 * a custom product/hero photo yet. Uploaded photos always take priority.
 */
export function resolveProductPhoto(
  uploadedUrl: string | null | undefined,
  productName: string,
  index: number
): string | null {
  if (uploadedUrl && uploadedUrl.trim()) return uploadedUrl;

  const lower = productName.toLowerCase();
  if (lower.includes("tmt") || lower.includes("sariya") || lower.includes("rebar")) {
    return STOCK_IMAGES.tmtBars;
  }
  if (lower.includes("pipe") || lower.includes("tube") || lower.includes("erw")) {
    return STOCK_IMAGES.msPipes;
  }
  if (
    lower.includes("angle") ||
    lower.includes("channel") ||
    lower.includes("beam") ||
    lower.includes("ismc") ||
    lower.includes("ismb")
  ) {
    return STOCK_IMAGES.steelBeams;
  }
  if (lower.includes("roof") || lower.includes("gi ") || lower.includes("colour")) {
    return STOCK_IMAGES.roofingSheets;
  }
  if (lower.includes("coil") || lower.includes("plate") || lower.includes("hr ") || lower.includes("cr ")) {
    return STOCK_IMAGES.steelCoils;
  }
  if (lower.includes("steel") || lower.includes("iron") || lower.includes("metal")) {
    const pool = [
      STOCK_IMAGES.tmtBars,
      STOCK_IMAGES.msPipes,
      STOCK_IMAGES.steelBeams,
      STOCK_IMAGES.roofingSheets,
      STOCK_IMAGES.steelCoils,
    ];
    return pool[index % pool.length]!;
  }

  return null;
}

export function resolveHeroBackdropPhoto(
  galleryUrls: string[],
  businessName: string,
  keywords: string[]
): string | null {
  if (galleryUrls.length > 0 && galleryUrls[0]) {
    return galleryUrls[0];
  }
  const combined = `${businessName} ${keywords.join(" ")}`.toLowerCase();
  if (
    combined.includes("steel") ||
    combined.includes("iron") ||
    combined.includes("tmt") ||
    combined.includes("pipe") ||
    combined.includes("metal")
  ) {
    return STOCK_IMAGES.heroSteel;
  }
  return STOCK_IMAGES.heroSteel;
}
