import type { Metadata } from "next";
import { DhanveraApp } from "@/components/DhanveraApp";
import { VedicConsultationLanding } from "@/components/vedic/VedicConsultationLanding";
import { ConsultationJsonLd } from "@/components/vedic/ConsultationJsonLd";
import { BUSINESS_LISTING } from "@/config/social";

export const metadata: Metadata = {
  title: "Dr. Nancy Bansal — Kundali, Vedic Astrology, Vastu & Life-Skills Consultation",
  description:
    "Modern Kundali, Vedic astrology, zero-demolition Vastu, and practical life skills by Dr. Nancy Bansal for corporate employees and young professionals. Private Google Storage vault & direct WhatsApp clarity.",
  ...(BUSINESS_LISTING.siteUrl
    ? {
        alternates: { canonical: BUSINESS_LISTING.siteUrl },
        openGraph: {
          type: "website",
          url: BUSINESS_LISTING.siteUrl,
          siteName: "Dr. Nancy Bansal",
          title: "Dr. Nancy Bansal — Kundali, Vedic Astrology, Vastu & Life Skills",
          description:
            "Kundali, Vedic astrology and zero-demolition Vastu for corporate employees and young professionals. Simple remedies, WhatsApp follow-up.",
          images: [`${BUSINESS_LISTING.siteUrl}/images/vedic/dr-nancy-real.png`],
          locale: "en_IN",
        },
      }
    : {}),
  ...(BUSINESS_LISTING.googleSiteVerification
    ? { verification: { google: BUSINESS_LISTING.googleSiteVerification } }
    : {}),
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ surveyId?: string }>;
}) {
  const params = await searchParams;
  if (params.surveyId) {
    return <DhanveraApp initialSurveyId={params.surveyId} />;
  }
  return (
    <>
      <ConsultationJsonLd />
      <VedicConsultationLanding />
    </>
  );
}
