import { z } from "zod";

export const AudienceTrackSchema = z.enum([
  "corporate_professional",
  "young_youth",
  "founder_creator",
  "student_transition",
]);
export type AudienceTrack = z.infer<typeof AudienceTrackSchema>;

export const ChallengeFocusSchema = z.enum([
  "career_plateau",
  "burnout_focus",
  "switch_startup",
  "wfh_vastu",
  "relationship_clarity",
]);
export type ChallengeFocus = z.infer<typeof ChallengeFocusSchema>;

export const SessionTypeSchema = z.enum([
  "kundali_career_strategy",
  "wfh_vastu_audit",
  "life_skill_360_reset",
]);
export type SessionType = z.infer<typeof SessionTypeSchema>;

export const LivingSetupSchema = z.enum([
  "rented_apartment",
  "pg_shared",
  "own_home",
  "hybrid_office",
]);
export type LivingSetup = z.infer<typeof LivingSetupSchema>;

export const ClientAttachmentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(160),
  category: z.enum(["kundali_chart", "floor_plan", "other"]),
  contentType: z.string().min(1),
  sizeBytes: z.number().nonnegative(),
  storagePath: z.string().min(1),
  url: z.string().min(1),
  storageProvider: z.enum(["google_cloud_storage", "local_vault_fallback"]),
  bucketName: z.string().nullable(),
  uploadedAt: z.string().min(1),
});
export type ClientAttachment = z.infer<typeof ClientAttachmentSchema>;

export const ConsultationIntakeSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, "Please enter a valid WhatsApp number.")
    .max(22),
  email: z.string().trim().email("Enter a valid email address.").or(z.literal("")).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  audienceTrack: AudienceTrackSchema,
  challengeFocus: ChallengeFocusSchema,
  sessionType: SessionTypeSchema,
  livingSetup: LivingSetupSchema.optional().default("rented_apartment"),
  birthDate: z.string().trim().max(30).optional().default(""),
  birthTime: z.string().trim().max(30).optional().default(""),
  birthPlace: z.string().trim().max(120).optional().default(""),
  lifeSkillGoal: z
    .string()
    .trim()
    .min(8, "Share a brief note on what you want clarity on.")
    .max(1500),
  diagnosticSummary: z.string().trim().max(600).optional().default(""),
  attachments: z.array(ClientAttachmentSchema).max(5).optional().default([]),
  joinWhatsappCircle: z.boolean().optional().default(true),
  consentToStore: z.boolean().refine((val) => val === true, {
    message: "Please confirm secure Google Storage consent for your consultation profile.",
  }),
});
export type ConsultationIntakeInput = z.infer<typeof ConsultationIntakeSchema>;

export interface StoredConsultationRecord {
  id: string;
  fullName: string;
  whatsappNumber: string;
  email: string;
  city: string;
  audienceTrack: AudienceTrack;
  challengeFocus: ChallengeFocus;
  sessionType: SessionType;
  livingSetup: LivingSetup;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  lifeSkillGoal: string;
  diagnosticSummary: string;
  attachments: ClientAttachment[];
  joinWhatsappCircle: boolean;
  consentToStore: boolean;
  storageProvider: "google_cloud_storage" | "local_vault_fallback";
  storagePath: string;
  bucketName: string | null;
  gcsUri: string;
  whatsappConsultationUrl: string;
  whatsappCircleUrl: string;
  createdAt: string;
}

export interface WhatsappJoinLog {
  id: string;
  name: string;
  whatsappNumber: string;
  audienceTrack: string;
  source: "circle_card" | "floating_button" | "intake_post_submit" | "hero_cta";
  createdAt: string;
}
