import { z } from "zod";

// ============================================================================
// Shared Enums & Value Types
// ============================================================================

export const UiLanguageSchema = z.enum(["en", "hi"]);
export type UiLanguage = z.infer<typeof UiLanguageSchema>;

export const SiteLanguageChoiceSchema = z.enum(["en", "hi", "both"]);
export type SiteLanguageChoice = z.infer<typeof SiteLanguageChoiceSchema>;

export const BusinessTypeSchema = z.enum([
  "manufacturer",
  "importer",
  "trader",
  "retailer",
  "service",
]);
export type BusinessType = z.infer<typeof BusinessTypeSchema>;

export const VisualMoodIdSchema = z.enum([
  "industrial_steel",
  "warm_heritage",
  "clean_corporate",
  "vibrant_bazaar",
  "trust_service",
  "earthy_agro",
]);
export type VisualMoodId = z.infer<typeof VisualMoodIdSchema>;

export const SiteStatusSchema = z.enum([
  "draft",
  "preview",
  "approved",
  "paid",
  "domain_pending",
  "live",
  "failed",
]);
export type SiteStatus = z.infer<typeof SiteStatusSchema>;

export const UserRoleSchema = z.enum(["owner", "admin"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

// ============================================================================
// Survey Schema (Phase 1 Core)
// ============================================================================

export const UploadedAssetSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string(),
  storagePath: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().nonnegative(),
  uploadedAt: z.string(),
});
export type UploadedAsset = z.infer<typeof UploadedAssetSchema>;

export const ProductItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Product or service name is required").max(120),
  description: z.string().max(400).default(""),
  priceInr: z.string().max(40).optional().default(""),
  priceOnRequest: z.boolean().default(true),
  photo: UploadedAssetSchema.nullable().optional().default(null),
});
export type ProductItem = z.infer<typeof ProductItemSchema>;

export const SurveyDataSchema = z.object({
  // Step 1: Business Basics
  businessName: z.string().max(140).default(""),
  ownerName: z.string().max(120).default(""),
  businessType: BusinessTypeSchema.default("trader"),

  // Step 2: What They Sell (up to 12)
  products: z.array(ProductItemSchema).max(12).default([]),

  // Step 3: Unique Selling Points
  uspChips: z.array(z.string()).default([]),
  customUsps: z.array(z.string()).default([]),

  // Step 4: Location & Markets
  city: z.string().max(80).default(""),
  fullAddress: z.string().max(350).default(""),
  googleMapsLink: z.string().max(500).default(""),
  serviceAreas: z.array(z.string()).default([]),

  // Step 5: Contact & Social
  phone: z.string().max(25).default(""),
  whatsapp: z.string().max(25).default(""),
  whatsappSameAsPhone: z.boolean().default(true),
  email: z.string().max(160).default(""),
  instagramHandle: z.string().max(100).default(""),
  facebookPage: z.string().max(200).default(""),

  // Step 6: Trade Details (Optional)
  gstin: z.string().max(20).default(""),
  iecCode: z.string().max(20).default(""),
  certifications: z.array(z.string()).default([]),
  yearEstablished: z.string().max(10).default(""),
  minimumOrderQuantity: z.string().max(100).default(""),

  // Step 7: Brand Assets (Uploads)
  logo: UploadedAssetSchema.nullable().default(null),
  photos: z.array(UploadedAssetSchema).max(10).default([]),
  cataloguePdf: UploadedAssetSchema.nullable().default(null),

  // Step 8: Brand Feel & Colours
  visualMood: VisualMoodIdSchema.default("industrial_steel"),
  preferredPrimaryColor: z.string().max(20).default(""),
  preferredAccentColor: z.string().max(20).default(""),

  // Step 9: Website Language
  websiteLanguage: SiteLanguageChoiceSchema.default("both"),

  // Step 10: Preferred Domain Names (up to 3)
  preferredDomains: z.array(z.string().max(120)).max(3).default(["", "", ""]),
});
export type SurveyData = z.infer<typeof SurveyDataSchema>;

/**
 * Strict schema used when submitting the survey at the end of Step 10.
 * Drafts can be saved partially at any step via SurveyDataSchema.
 */
export const CompleteSurveySubmissionSchema = SurveyDataSchema.extend({
  businessName: z.string().trim().min(2, "Business name is required"),
  ownerName: z.string().trim().min(2, "Owner name is required"),
  products: z.array(ProductItemSchema).min(1, "Add at least 1 product or service").max(12),
  city: z.string().trim().min(2, "City is required"),
  fullAddress: z.string().trim().min(5, "Full address is required"),
  phone: z.string().trim().min(7, "Phone number is required"),
  whatsapp: z.string().trim().min(7, "WhatsApp number is required"),
});

// ============================================================================
// SiteBrief Zod Schema (Used in Phase 2, defined here for Data Model alignment)
// ============================================================================

export const TemplateIdSchema = z.enum([
  "atelier-industrial",
  "bazaar-classic",
  "corporate-edge",
]);
export type TemplateId = z.infer<typeof TemplateIdSchema>;

export const LocalizedTextSchema = z.object({
  en: z.string().optional(),
  hi: z.string().optional(),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export const SiteBriefSectionTypeSchema = z.enum([
  "hero",
  "video_welcome",
  "about",
  "products",
  "how_it_works",
  "usp",
  "faq",
  "certifications",
  "gallery",
  "enquiry",
  "map",
  "contact",
]);
export type SiteBriefSectionType = z.infer<typeof SiteBriefSectionTypeSchema>;

export const SiteBriefSchema = z.object({
  templateId: TemplateIdSchema,
  palette: z.object({
    primary: z.string().min(4),
    secondary: z.string().min(4),
    accent: z.string().min(4),
    background: z.string().min(4),
    text: z.string().min(4),
  }),
  fonts: z.object({
    heading: z.string().min(1),
    body: z.string().min(1),
  }),
  language: z.array(UiLanguageSchema).min(1),
  seo: z.object({
    title: z.string().min(3).max(160),
    metaDescription: z.string().min(10).max(320),
    keywords: z.array(z.string()).min(1).max(20),
  }),
  sections: z
    .array(
      z.object({
        type: SiteBriefSectionTypeSchema,
        content: z.record(z.unknown()),
      })
    )
    .min(3),
  contact: z.object({
    phone: z.string().min(5),
    whatsapp: z.string().min(5),
    whatsappPrefill: z.string().min(1),
    instagram: z.string().optional().default(""),
    facebook: z.string().optional().default(""),
    email: z.string().optional().default(""),
    address: z.string().min(3),
    mapsUrl: z.string().optional().default(""),
  }),
  schemaOrg: z.record(z.unknown()),
});
export type SiteBrief = z.infer<typeof SiteBriefSchema>;

export const CopywritingOutputSchema = z.object({
  hero: z.object({
    headline: LocalizedTextSchema,
    subheadline: LocalizedTextSchema,
    primaryCta: LocalizedTextSchema,
    secondaryCta: LocalizedTextSchema,
  }),
  about: z.object({
    heading: LocalizedTextSchema,
    body: LocalizedTextSchema,
  }),
  productsSection: z.object({
    heading: LocalizedTextSchema,
    ctaLabel: LocalizedTextSchema,
    items: z.array(
      z.object({
        id: z.string(),
        name: LocalizedTextSchema,
        description: LocalizedTextSchema,
      })
    ),
  }),
  enquirySection: z.object({
    heading: LocalizedTextSchema,
    submitLabel: LocalizedTextSchema,
  }),
  whatsappPrefill: z.string().min(3).max(240),
});
export type CopywritingOutput = z.infer<typeof CopywritingOutputSchema>;

// ============================================================================
// 9 Firestore Collection Document Interfaces
// ============================================================================

export interface UserDoc {
  uid: string;
  phone: string | null;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  preferredUiLanguage: UiLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessDoc {
  id: string;
  ownerId: string;
  name: string;
  ownerName: string;
  type: BusinessType;
  city: string;
  createdAt: string;
  updatedAt: string;
}

export interface SurveyDoc {
  id: string;
  businessId: string;
  ownerId: string;
  siteId: string;
  currentStep: number;
  completedSteps: number[];
  status: "in_progress" | "submitted";
  data: SurveyData;
  lastSavedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteBriefDoc {
  id: string;
  siteId: string;
  businessId: string;
  ownerId: string;
  version: number;
  brief: SiteBrief;
  changeRequest?: string;
  createdBy: "system" | "owner_chat" | "admin";
  createdAt: string;
}

export interface SiteDoc {
  id: string;
  businessId: string;
  ownerId: string;
  slug: string;
  businessName: string;
  customDomain: string | null;
  status: SiteStatus;
  activeBriefVersion: number | null;
  adminApproved: boolean;
  autoApprove: boolean;
  manualReviewRequired?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDoc {
  id: string;
  siteId: string;
  businessId: string;
  ownerId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amountInr: number;
  domainName: string;
  status: "created" | "paid" | "failed" | "refunded";
  createdAt: string;
  updatedAt: string;
}

export interface DomainDoc {
  id: string;
  siteId: string;
  orderId: string;
  ownerId: string;
  domainName: string;
  registrar: "resellerclub" | "mock";
  status: "pending" | "registered" | "dns_configured" | "failed";
  registrantContact: {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
  };
  dnsRecords: Array<{ type: string; host: string; value: string; ttl: number }>;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryDoc {
  id: string;
  siteId: string;
  businessId: string;
  ownerId: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  source: "website_form" | "whatsapp_click";
  createdAt: string;
}

export interface JobDoc {
  id: string;
  siteId: string;
  businessId: string;
  ownerId: string;
  step:
    | "survey_submit"
    | "brief_generate"
    | "copywrite"
    | "video_generate"
    | "brief_chat_edit"
    | "enquiry_notify"
    | "payment_verify"
    | "domain_register"
    | "hosting_attach"
    | "go_live_notify";
  status: "pending" | "running" | "succeeded" | "failed";
  attempt: number;
  startedAt: string;
  finishedAt: string | null;
  error: string | null;
  metadata?: Record<string, unknown>;
}
