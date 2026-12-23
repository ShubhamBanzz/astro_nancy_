import { Facebook, Instagram, Linkedin, MapPin, Youtube } from "lucide-react";
import type { ReactNode } from "react";
import { BUSINESS_LISTING, SOCIAL_PROFILES, type SocialPlatform } from "@/config/social";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.7 5.7 0 0 0-.77-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.32l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  );
}

const ICONS: Record<SocialPlatform, (cls: string) => ReactNode> = {
  instagram: (cls) => <Instagram className={cls} aria-hidden="true" />,
  youtube: (cls) => <Youtube className={cls} aria-hidden="true" />,
  linkedin: (cls) => <Linkedin className={cls} aria-hidden="true" />,
  facebook: (cls) => <Facebook className={cls} aria-hidden="true" />,
  tiktok: (cls) => <TikTokIcon className={cls} />,
  x: (cls) => <XIcon className={cls} />,
};

/** Row of icon links to Dr. Nancy's public profiles. Renders nothing if none are set. */
export function SocialLinks({ className = "" }: { className?: string }) {
  const hasMaps = Boolean(BUSINESS_LISTING.googleMapsUrl);
  if (SOCIAL_PROFILES.length === 0 && !hasMaps) return null;

  const itemClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800";

  return (
    <nav aria-label="Dr. Nancy Bansal on social media" className={`flex flex-wrap items-center gap-2 ${className}`}>
      {SOCIAL_PROFILES.map((p) => (
        <a
          key={p.platform}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer me"
          aria-label={`Dr. Nancy Bansal on ${p.label}`}
          title={p.label}
          className={itemClass}
        >
          {ICONS[p.platform]("h-4 w-4")}
        </a>
      ))}
      {hasMaps && (
        <a
          href={BUSINESS_LISTING.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Find Dr. Nancy Bansal on Google Maps"
          title="Google Maps"
          className={itemClass}
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
    </nav>
  );
}
