import type { Metadata } from "next";
import { DhanveraApp } from "@/components/DhanveraApp";
import { VedicConsultationLanding } from "@/components/vedic/VedicConsultationLanding";

export const metadata: Metadata = {
  title: "Dr. Nancy Bansal — Kundali, Vedic Astrology, Vastu & Life-Skills Consultation",
  description:
    "Modern Kundali, Vedic astrology, zero-demolition Vastu, and practical life skills by Dr. Nancy Bansal for corporate employees and young professionals. Private Google Storage vault & direct WhatsApp clarity.",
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
  return <VedicConsultationLanding />;
}
