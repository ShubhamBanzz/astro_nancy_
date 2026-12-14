import { NextRequest, NextResponse } from "next/server";
import {
  createConsultation,
  getConsultationStats,
  getConsultationSummaryById,
} from "@/server/consultation-store";
import { getGoogleSheetsStatus } from "@/server/google-sheets";
import { getGoogleStorageStatus } from "@/server/google-storage";
import { ConsultationIntakeSchema } from "@/types/consultation";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (id) {
    const summary = await getConsultationSummaryById(id);
    if (!summary) {
      return NextResponse.json(
        { error: "Consultation reference not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, consultation: summary });
  }

  const [storageStatus, sheetsStatus, stats] = await Promise.all([
    Promise.resolve(getGoogleStorageStatus()),
    Promise.resolve(getGoogleSheetsStatus()),
    getConsultationStats(),
  ]);

  return NextResponse.json({
    ok: true,
    storageStatus,
    sheetsStatus,
    stats,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = ConsultationIntakeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the required consultation fields.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { record, sheetSync } = await createConsultation(parsed.data);

  return NextResponse.json(
    {
      ok: true,
      consultationId: record.id,
      storageProvider: record.storageProvider,
      storagePath: record.storagePath,
      bucketName: record.bucketName,
      gcsUri: record.gcsUri,
      sheetSync,
      whatsappConsultationUrl: record.whatsappConsultationUrl,
      whatsappCircleUrl: record.whatsappCircleUrl,
      createdAt: record.createdAt,
    },
    { status: 201 }
  );
}
