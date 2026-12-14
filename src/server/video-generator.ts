import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { AI_LIMITS, GEMINI_VIDEO_MODEL } from "@/config/ai";
import { getServerSecrets } from "@/config/env";
import { getAdminStorage, isFirebaseAdminConfigured } from "./firebase-admin";
import { checkAndConsumeAiRateLimit, nowIso, recordJob } from "./db";

export interface VeoGenerationResult {
  videoUrl: string | null;
  mode: "google_veo" | "interactive_reel_fallback";
  message: string;
}

/**
 * Generates an MP4 hero/welcome video using Google Gemini Veo API (`GEMINI_VIDEO_MODEL`)
 * via predictLongRunning + operation polling. When `GEMINI_API_KEY` is unset, cleanly
 * returns the interactive 30-second multi-scene Hero Reel fallback without erroring.
 */
export async function generateWelcomeVideoWithVeo(params: {
  uid: string;
  siteId: string;
  businessId: string;
  veoPrompt: string;
}): Promise<VeoGenerationResult> {
  const secrets = getServerSecrets();
  const startedAt = nowIso();

  if (!secrets.geminiApiKey) {
    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "video_generate",
      status: "succeeded",
      attempt: 1,
      startedAt,
      finishedAt: nowIso(),
      error: null,
      metadata: {
        mode: "interactive_reel_fallback",
        model: GEMINI_VIDEO_MODEL,
        reason: "GEMINI_API_KEY not configured",
      },
    });
    return {
      videoUrl: null,
      mode: "interactive_reel_fallback",
      message:
        "30-second interactive welcome reel is active. Set GEMINI_API_KEY in .env.local to render a native Google Veo MP4.",
    };
  }

  const limit = await checkAndConsumeAiRateLimit(
    params.uid,
    AI_LIMITS.maxCallsPerUserPerHour
  );
  if (!limit.allowed) {
    throw new Error(
      `Hourly AI rate limit reached (${AI_LIMITS.maxCallsPerUserPerHour}/hour).`
    );
  }

  try {
    const startUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_VIDEO_MODEL
    )}:predictLongRunning?key=${encodeURIComponent(secrets.geminiApiKey)}`;

    const startRes = await fetch(startUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(AI_LIMITS.timeoutMs),
      body: JSON.stringify({
        instances: [{ prompt: params.veoPrompt }],
        parameters: {
          aspectRatio: "16:9",
          personGeneration: "allow_adult",
          durationSeconds: 8,
        },
      }),
    });

    if (!startRes.ok) {
      const errText = await startRes.text().catch(() => "");
      throw new Error(`Google Veo start error (${startRes.status}): ${errText.slice(0, 220)}`);
    }

    const opPayload = (await startRes.json()) as { name?: string };
    const operationName = opPayload.name;
    if (!operationName) {
      throw new Error("Google Veo did not return a long-running operation name.");
    }

    // Poll until complete or timeout
    const deadline = Date.now() + AI_LIMITS.videoTimeoutMs;
    let videoUri: string | null = null;

    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 4000));
      const pollUrl = `https://generativelanguage.googleapis.com/v1beta/${operationName}?key=${encodeURIComponent(
        secrets.geminiApiKey
      )}`;
      const pollRes = await fetch(pollUrl, {
        signal: AbortSignal.timeout(AI_LIMITS.timeoutMs),
      });
      if (!pollRes.ok) continue;

      const pollData = (await pollRes.json()) as {
        done?: boolean;
        error?: { message?: string };
        response?: {
          generateVideoResponse?: {
            generatedSamples?: Array<{ video?: { uri?: string } }>;
          };
        };
      };

      if (pollData.error?.message) {
        throw new Error(`Google Veo error: ${pollData.error.message}`);
      }

      if (pollData.done) {
        videoUri =
          pollData.response?.generateVideoResponse?.generatedSamples?.[0]?.video
            ?.uri || null;
        break;
      }
    }

    if (!videoUri) {
      throw new Error("Google Veo video generation timed out.");
    }

    // Download generated MP4 bytes and store in Firebase Storage or local demo-uploads
    const downloadUrl = videoUri.includes("?")
      ? `${videoUri}&key=${encodeURIComponent(secrets.geminiApiKey)}`
      : `${videoUri}?key=${encodeURIComponent(secrets.geminiApiKey)}`;
    const videoRes = await fetch(downloadUrl, {
      signal: AbortSignal.timeout(AI_LIMITS.timeoutMs),
    });
    if (!videoRes.ok) {
      throw new Error(`Failed to download Veo video (${videoRes.status})`);
    }
    const buffer = Buffer.from(await videoRes.arrayBuffer());
    const id = `vid_${crypto.randomBytes(6).toString("hex")}.mp4`;

    let publicVideoUrl: string;
    if (isFirebaseAdminConfigured()) {
      const storagePath = `users/${params.uid}/businesses/${params.businessId}/video/${id}`;
      const bucket = getAdminStorage().bucket();
      const gcsFile = bucket.file(storagePath);
      await gcsFile.save(buffer, {
        metadata: { contentType: "video/mp4" },
      });
      const [signedUrl] = await gcsFile.getSignedUrl({
        action: "read",
        expires: Date.now() + 1000 * 60 * 60 * 24 * 30,
      });
      publicVideoUrl = signedUrl;
    } else {
      const relDir = path.join("demo-uploads", params.uid, params.businessId, "video");
      const absDir = path.join(process.cwd(), "public", relDir);
      fs.mkdirSync(absDir, { recursive: true });
      fs.writeFileSync(path.join(absDir, id), buffer);
      publicVideoUrl = `/${relDir.replace(/\\/g, "/")}/${id}`;
    }

    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "video_generate",
      status: "succeeded",
      attempt: 1,
      startedAt,
      finishedAt: nowIso(),
      error: null,
      metadata: {
        mode: "google_veo",
        model: GEMINI_VIDEO_MODEL,
        videoUrl: publicVideoUrl,
      },
    });

    return {
      videoUrl: publicVideoUrl,
      mode: "google_veo",
      message: "Generated Google Veo hero video and attached to SiteBrief.",
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "video_generate",
      status: "failed",
      attempt: 1,
      startedAt,
      finishedAt: nowIso(),
      error: errMsg,
      metadata: { model: GEMINI_VIDEO_MODEL },
    });
    throw err;
  }
}
