import { CONSULTATION_BRAND } from "@/config/consultation";
import { BUSINESS_LISTING, SOCIAL_PROFILES } from "@/config/social";

/**
 * Structured data so Google links the website, the Google Business Profile
 * and the social profiles to the same business (schema.org ProfessionalService).
 */
export function ConsultationJsonLd() {
  const {
    siteUrl,
    email,
    streetAddress,
    locality,
    region,
    postalCode,
    country,
    googleMapsUrl,
  } = BUSINESS_LISTING;

  const sameAs = [...SOCIAL_PROFILES.map((p) => p.url), googleMapsUrl].filter(Boolean);
  const phone = CONSULTATION_BRAND.whatsappNumber ? `+${CONSULTATION_BRAND.whatsappNumber}` : undefined;
  const hasAddress = Boolean(streetAddress || locality || region || postalCode);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: CONSULTATION_BRAND.brandName,
    description:
      "Kundali, Vedic astrology, zero-demolition Vastu and practical life-skills consultation for corporate employees and young professionals.",
    founder: {
      "@type": "Person",
      name: CONSULTATION_BRAND.expertName,
      jobTitle: "Vedic Astrologer & Vastu Consultant",
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Doctorate",
        about: "Astrology",
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
    // Online practice from Delhi, open to clients anywhere in India.
    areaServed: { "@type": "Country", name: "India" },
    serviceType: ["Kundali reading", "Vedic astrology consultation", "Vastu consultation", "Life-skills coaching"],
    priceRange: "₹₹",
    ...(siteUrl ? { url: siteUrl, image: `${siteUrl}/images/vedic/dr-nancy-real.png` } : {}),
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(hasAddress
      ? {
          address: {
            "@type": "PostalAddress",
            ...(streetAddress ? { streetAddress } : {}),
            ...(locality ? { addressLocality: locality } : {}),
            ...(region ? { addressRegion: region } : {}),
            ...(postalCode ? { postalCode } : {}),
            addressCountry: country,
          },
        }
      : {}),
    ...(phone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            telephone: phone,
            contactType: "customer service",
            availableLanguage: ["English", "Hindi"],
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped is safe to inline.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
