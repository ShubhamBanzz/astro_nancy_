/**
 * Server-side AI configuration for Dhanvera Sites.
 * Keep model names in this single config file so they can be changed
 * without touching brief-generation, copywriting, or video logic.
 */
export const GEMINI_MODEL = "gemini-2.5-flash" as const;
export const GEMINI_VIDEO_MODEL = "veo-2.0-generate-001" as const;

export const AI_LIMITS = {
  timeoutMs: 25_000,
  videoTimeoutMs: 120_000,
  maxRetries: 1,
  maxCallsPerUserPerHour: 20,
} as const;
