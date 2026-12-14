import { NextRequest, NextResponse } from "next/server";
import {
  getGoogleStorageStatus,
  uploadClientBinaryToGoogleStorage,
} from "@/server/google-storage";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const clientKey = String(formData.get("clientKey") || "intake-draft");
  const rawCategory = String(formData.get("category") || "kundali_chart");
  const category =
    rawCategory === "floor_plan" || rawCategory === "kundali_chart"
      ? rawCategory
      : "other";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf";

  if (!isImage && !isPdf) {
    return NextResponse.json(
      { error: "Please upload a PNG, JPG, WebP image or PDF file." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File size must be 10 MB or smaller." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const attachment = await uploadClientBinaryToGoogleStorage({
    clientKey,
    category,
    fileName: file.name,
    contentType: file.type,
    buffer,
  });

  const storageStatus = getGoogleStorageStatus();

  return NextResponse.json(
    {
      ok: true,
      attachment,
      storageStatus,
    },
    { status: 201 }
  );
}
