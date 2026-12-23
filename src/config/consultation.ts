export const CONSULTATION_BRAND = {
  brandName: "Dr. Nancy Bansal",
  tagline: "Kundali · Vedic Astrology · Vastu & Modern Life Skills",
  expertName: "Dr. Nancy Bansal",
  expertCredentials: "Kundali, Vedic Astrology & Vastu Expert · Modern Life-Skills Mentor",
  city: "Delhi · Consultations across India",
  whatsappNumber:
    process.env.NEXT_PUBLIC_CONSULTATION_WHATSAPP?.replace(/\D/g, "") || "919876543210",
  whatsappCommunityUrl:
    process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL?.trim() || "",
  googleFormUrl:
    process.env.NEXT_PUBLIC_GOOGLE_FORM_URL?.trim() || "",
  email: "clarity@pranagrid.in",
};

export function buildWhatsappUrl(message: string): string {
  const num = CONSULTATION_BRAND.whatsappNumber || "919876543210";
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsappCircleUrl(trackLabel?: string): string {
  if (CONSULTATION_BRAND.whatsappCommunityUrl) {
    return CONSULTATION_BRAND.whatsappCommunityUrl;
  }
  const suffix = trackLabel ? ` (Track: ${trackLabel})` : "";
  return buildWhatsappUrl(
    `Hi ${CONSULTATION_BRAND.brandName} team! I'd like to join the Weekly Vedic + Life-Skills WhatsApp Clarity Circle for corporate & young professionals${suffix}.`
  );
}
