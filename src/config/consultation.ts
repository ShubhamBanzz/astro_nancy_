export const CONSULTATION_BRAND = {
  brandName: "Dr. Nancy Bansal",
  tagline: "Kundali · Vedic Astrology · Vastu & Modern Life Skills",
  expertName: "Dr. Nancy Bansal",
  expertCredentials: "Kundali, Vedic Astrology & Vastu Expert · Modern Life-Skills Mentor",
  city: "Bengaluru & Remote Worldwide",
  whatsappNumber:
    // Set NEXT_PUBLIC_CONSULTATION_WHATSAPP in Vercel (country code + number, e.g. 91XXXXXXXXXX).
    // No placeholder fallback: a dummy number would send real clients to a stranger.
    process.env.NEXT_PUBLIC_CONSULTATION_WHATSAPP?.replace(/\D/g, "") || "",
  whatsappCommunityUrl:
    process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL?.trim() || "",
  googleFormUrl:
    process.env.NEXT_PUBLIC_GOOGLE_FORM_URL?.trim() || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
};

export function buildWhatsappUrl(message: string): string {
  const num = CONSULTATION_BRAND.whatsappNumber;
  // Without a number, wa.me opens WhatsApp with the message and lets the visitor pick a chat.
  return num
    ? `https://wa.me/${num}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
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
