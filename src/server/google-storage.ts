import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { Storage, type Bucket } from "@google-cloud/storage";
import { getServerSecrets } from "@/config/env";
import { getAdminStorage, isFirebaseAdminConfigured } from "./firebase-admin";
import type { ClientAttachment, StoredConsultationRecord } from "@/types/consultation";

export type StorageProviderMode = "google_cloud_storage" | "local_vault_fallback";

export interface GoogleStorageStatus {
  configured: boolean;
  mode: StorageProviderMode;
  bucketName: string | null;
}

let cachedGcsClient: Storage | null = null;

function resolveGcsBucket(): { bucket: Bucket; bucketName: string } | null {
  const secrets = getServerSecrets();

  // 1. Explicit Google Cloud Storage credentials / ADC + GCS_BUCKET_NAME
  if (secrets.gcsBucketName) {
    if (secrets.gcsProjectId && secrets.gcsClientEmail && secrets.gcsPrivateKey) {
      if (!cachedGcsClient) {
        cachedGcsClient = new Storage({
          projectId: secrets.gcsProjectId,
          credentials: {
            client_email: secrets.gcsClientEmail,
            private_key: secrets.gcsPrivateKey,
          },
        });
      }
      return {
        bucket: cachedGcsClient.bucket(secrets.gcsBucketName),
        bucketName: secrets.gcsBucketName,
      };
    }

    if (secrets.googleApplicationCredentials) {
      if (!cachedGcsClient) {
        cachedGcsClient = new Storage({
          projectId: secrets.gcsProjectId || undefined,
          keyFilename: secrets.googleApplicationCredentials,
        });
      }
      return {
        bucket: cachedGcsClient.bucket(secrets.gcsBucketName),
        bucketName: secrets.gcsBucketName,
      };
    }
  }

  // 2. Fallback to Firebase Admin Storage (which wraps Google Cloud Storage)
  if (isFirebaseAdminConfigured()) {
    const bucket = getAdminStorage().bucket();
    return {
      bucket,
      bucketName: bucket.name,
    };
  }

  return null;
}

export function getGoogleStorageStatus(): GoogleStorageStatus {
  const resolved = resolveGcsBucket();
  if (resolved) {
    return {
      configured: true,
      mode: "google_cloud_storage",
      bucketName: resolved.bucketName,
    };
  }
  return {
    configured: false,
    mode: "local_vault_fallback",
    bucketName: null,
  };
}

function sanitizeSegment(raw: string, fallback = "item"): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || fallback;
}

export async function uploadClientBinaryToGoogleStorage(params: {
  clientKey: string;
  category: "kundali_chart" | "floor_plan" | "other";
  fileName: string;
  contentType: string;
  buffer: Buffer;
}): Promise<ClientAttachment> {
  const id = `att_${crypto.randomBytes(6).toString("hex")}`;
  const uploadedAt = new Date().toISOString();
  const safeClient = sanitizeSegment(params.clientKey, "guest");
  const safeName = sanitizeSegment(params.fileName, "document");
  const storagePath = `clients/${safeClient}/${params.category}/${id}_${safeName}`;

  const resolved = resolveGcsBucket();
  if (resolved) {
    const gcsFile = resolved.bucket.file(storagePath);
    await gcsFile.save(params.buffer, {
      resumable: false,
      metadata: {
        contentType: params.contentType,
        metadata: {
          clientKey: safeClient,
          category: params.category,
          uploadedAt,
        },
      },
    });

    const [signedUrl] = await gcsFile.getSignedUrl({
      action: "read",
      expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });

    return {
      id,
      name: params.fileName,
      category: params.category,
      contentType: params.contentType,
      sizeBytes: params.buffer.length,
      storagePath,
      url: signedUrl,
      storageProvider: "google_cloud_storage",
      bucketName: resolved.bucketName,
      uploadedAt,
    };
  }

  // Local GCS-compatible vault fallback when cloud credentials are unset
  // On Vercel serverless functions, process.cwd() is read-only so write to os.tmpdir()
  const useTmp = Boolean(process.env.VERCEL);
  const relDir = path.join("client-vault", safeClient, params.category);
  const absDir = useTmp
    ? path.join(os.tmpdir(), "pranagrid-vault", relDir)
    : path.join(process.cwd(), "public", relDir);
  fs.mkdirSync(absDir, { recursive: true });
  const diskName = `${id}_${safeName}`;
  fs.writeFileSync(path.join(absDir, diskName), params.buffer);

  return {
    id,
    name: params.fileName,
    category: params.category,
    contentType: params.contentType,
    sizeBytes: params.buffer.length,
    storagePath,
    url: useTmp
      ? `tmp-vault://${storagePath}`
      : `/${relDir.replace(/\\/g, "/")}/${diskName}`,
    storageProvider: "local_vault_fallback",
    bucketName: null,
    uploadedAt,
  };
}

export async function saveClientRecordToGoogleStorage(
  record: Omit<
    StoredConsultationRecord,
    "storageProvider" | "storagePath" | "bucketName" | "gcsUri"
  >
): Promise<{
  storageProvider: StorageProviderMode;
  storagePath: string;
  bucketName: string | null;
  gcsUri: string;
}> {
  const storagePath = `clients/${record.id}/intake.json`;
  const payload = JSON.stringify(
    {
      ...record,
      archivedAt: new Date().toISOString(),
      schemaVersion: "1.0",
    },
    null,
    2
  );

  const resolved = resolveGcsBucket();
  if (resolved) {
    const gcsFile = resolved.bucket.file(storagePath);
    await gcsFile.save(Buffer.from(payload, "utf8"), {
      resumable: false,
      metadata: {
        contentType: "application/json",
        metadata: {
          consultationId: record.id,
          audienceTrack: record.audienceTrack,
          challengeFocus: record.challengeFocus,
        },
      },
    });

    return {
      storageProvider: "google_cloud_storage",
      storagePath,
      bucketName: resolved.bucketName,
      gcsUri: `gs://${resolved.bucketName}/${storagePath}`,
    };
  }

  // Local GCS-compatible vault fallback
  const absDir = process.env.VERCEL
    ? path.join(os.tmpdir(), "pranagrid-vault", "client-vault", record.id)
    : path.join(process.cwd(), "public", "client-vault", record.id);
  fs.mkdirSync(absDir, { recursive: true });
  fs.writeFileSync(path.join(absDir, "intake.json"), payload, "utf8");

  return {
    storageProvider: "local_vault_fallback",
    storagePath,
    bucketName: null,
    gcsUri: `local-vault://${storagePath}`,
  };
}
