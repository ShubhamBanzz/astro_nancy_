import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/server/auth";
import { nowIso } from "@/server/db";
import { getAdminStorage, isFirebaseAdminConfigured } from "@/server/firebase-admin";
import type { UploadedAsset } from "@/types/models";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "file";
}

export async function POST(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Expected multipart form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const businessId = String(formData.get("businessId") || "draft").replace(/[^a-zA-Z0-9_-]/g, "");
  const assetType = String(formData.get("assetType") || "photos").replace(/[^a-zA-Z0-9_-]/g, "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf";

  if (!isImage && !isPdf) {
    return NextResponse.json(
      { error: "Only image files (PNG, JPG, WebP) and PDF catalogues are allowed." },
      { status: 400 }
    );
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  if (isPdf && file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "Catalogue PDF must be 15 MB or smaller." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = `ast_${crypto.randomBytes(6).toString("hex")}`;
  const cleanName = sanitizeFileName(file.name);
  const storagePath = `users/${ctx.uid}/businesses/${businessId}/${assetType}/${id}_${cleanName}`;

  if (isFirebaseAdminConfigured()) {
    const bucket = getAdminStorage().bucket();
    const gcsFile = bucket.file(storagePath);
    await gcsFile.save(buffer, {
      metadata: {
        contentType: file.type,
      },
    });
    const [signedUrl] = await gcsFile.getSignedUrl({
      action: "read",
      expires: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    const asset: UploadedAsset = {
      id,
      name: file.name,
      url: signedUrl,
      storagePath,
      contentType: file.type,
      sizeBytes: file.size,
      uploadedAt: nowIso(),
    };
    return NextResponse.json({ asset }, { status: 201 });
  }

  // Local Preview Mode: store in public/demo-uploads/
  const relativeDir = path.join("demo-uploads", ctx.uid, businessId, assetType);
  const absDir = path.join(process.cwd(), "public", relativeDir);
  fs.mkdirSync(absDir, { recursive: true });
  const fileName = `${id}_${cleanName}`;
  fs.writeFileSync(path.join(absDir, fileName), buffer);

  const asset: UploadedAsset = {
    id,
    name: file.name,
    url: `/${relativeDir.replace(/\\/g, "/")}/${fileName}`,
    storagePath,
    contentType: file.type,
    sizeBytes: file.size,
    uploadedAt: nowIso(),
  };

  return NextResponse.json({ asset }, { status: 201 });
}
