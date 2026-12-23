/**
 * Dr. Nancy Bansal — public profiles, WhatsApp and Google listing details.
 *
 * Everything here is read from NEXT_PUBLIC_* environment variables so the
 * links can be filled in (or changed) from the Vercel dashboard without a
 * code change. A link that is not set is simply not shown on the site.
 */

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "linkedin"
  | "facebook"
  | "tiktok"
  | "x";

export interface SocialProfile {
  platform: SocialPlatform;
  label: string;
  url: string;
}

function cleanUrl(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  // Only allow real web links so a typo can't inject a script URL.
  return /^https:\/\/[^\s]+$/i.test(trimmed) ? trimmed : "";
}

const RAW_PROFILES: Array<{ platform: SocialPlatform; label: string; url: string | undefined }> = [
  { platform: "instagram", label: "Instagram", url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM },
  { platform: "youtube", label: "YouTube", url: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE },
  { platform: "linkedin", label: "LinkedIn", url: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN },
  { platform: "facebook", label: "Facebook", url: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK },
  { platform: "tiktok", label: "TikTok", url: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK },
  { platform: "x", label: "X", url: process.env.NEXT_PUBLIC_SOCIAL_X },
];

export const SOCIAL_PROFILES: SocialProfile[] = RAW_PROFILES.map((p) => ({
  platform: p.platform,
  label: p.label,
  url: cleanUrl(p.url),
})).filter((p) => p.url.length > 0);

/** Business details used for Google (JSON-LD) and the footer. */
export const BUSINESS_LISTING = {
  siteUrl: (process.env.NEXT_PUBLIC_APP_URL?.trim() || "").replace(/\/+$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
  streetAddress: process.env.NEXT_PUBLIC_BUSINESS_STREET?.trim() || "",
  locality: process.env.NEXT_PUBLIC_BUSINESS_CITY?.trim() || "",
  region: process.env.NEXT_PUBLIC_BUSINESS_STATE?.trim() || "",
  postalCode: process.env.NEXT_PUBLIC_BUSINESS_PINCODE?.trim() || "",
  country: process.env.NEXT_PUBLIC_BUSINESS_COUNTRY?.trim() || "IN",
  googleMapsUrl: cleanUrl(process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL),
  googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "",
};
