import { DhanveraApp } from "@/components/DhanveraApp";

export default async function BuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ surveyId?: string }>;
}) {
  const params = await searchParams;
  return <DhanveraApp initialSurveyId={params.surveyId} />;
}
