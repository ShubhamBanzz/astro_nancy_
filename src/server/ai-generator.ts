import { z } from "zod";
import { AI_LIMITS, GEMINI_MODEL } from "@/config/ai";
import { getServerSecrets } from "@/config/env";
import {
  BRIEF_AGENT_SYSTEM_PROMPT,
  CHAT_EDIT_SYSTEM_PROMPT,
  COPYWRITING_AGENT_SYSTEM_PROMPT,
  HERO_VIDEO_STORYBOARD_PROMPT,
} from "@/config/prompts";
import { resolveHeroBackdropPhoto, resolveProductPhoto } from "@/lib/stock-media";
import {
  USP_CHIP_OPTIONS,
  VISUAL_MOOD_OPTIONS,
} from "@/lib/survey-options";
import {
  checkAndConsumeAiRateLimit,
  flagSiteForManualReview,
  nowIso,
  recordJob,
} from "./db";
import {
  CopywritingOutputSchema,
  SiteBriefSchema,
  type CopywritingOutput,
  type JobDoc,
  type SiteBrief,
  type SurveyData,
  type TemplateId,
  type UiLanguage,
} from "@/types/models";

// ============================================================================
// Helpers: Sanitizing & Fact-Grounded Building Blocks
// ============================================================================

export function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

function resolveLanguages(choice: SurveyData["websiteLanguage"]): UiLanguage[] {
  if (choice === "both") return ["en", "hi"];
  return [choice];
}

function pickDefaultTemplate(data: SurveyData): TemplateId {
  if (data.businessType === "manufacturer" || data.visualMood === "industrial_steel") {
    return "atelier-industrial";
  }
  if (data.businessType === "importer" || data.visualMood === "clean_corporate") {
    return "corporate-edge";
  }
  return "bazaar-classic";
}

function buildLocalUsps(data: SurveyData): Array<{ en: string; hi: string }> {
  const chipLabels = data.uspChips
    .map((id) => USP_CHIP_OPTIONS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ en: c.label.en, hi: c.label.hi }));

  const custom = data.customUsps
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ en: text, hi: text }));

  return [...chipLabels, ...custom];
}

function buildLocalSchemaOrg(data: SurveyData, slug: string): Record<string, unknown> {
  const sameAs = [
    data.instagramHandle
      ? `https://instagram.com/${data.instagramHandle.replace(/^@/, "")}`
      : "",
    data.facebookPage || "",
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: data.businessName,
    url: `https://dhanvera.sites/s/${slug}`,
    telephone: data.phone,
    ...(data.email ? { email: data.email } : {}),
    ...(data.yearEstablished ? { foundingDate: data.yearEstablished } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: data.fullAddress,
      addressLocality: data.city,
      addressCountry: "IN",
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

// ============================================================================
// Low-Level Gemini REST Client with Timeout, Backoff, Rate-Limit & Zod Retry
// ============================================================================

async function fetchGeminiWithBackoff(params: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL
  )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

  let lastError: Error | null = null;
  const maxHttpAttempts = 2;

  for (let attempt = 1; attempt <= maxHttpAttempts; attempt++) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(AI_LIMITS.timeoutMs),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: params.systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: params.userPrompt }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        const retryable = response.status === 429 || response.status >= 500;
        const err = new Error(
          `Gemini API error (${response.status}): ${text.slice(0, 240)}`
        );
        if (retryable && attempt < maxHttpAttempts) {
          lastError = err;
          await new Promise((r) => setTimeout(r, 700 * attempt));
          continue;
        }
        throw err;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("Gemini returned an empty response payload.");
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      return JSON.parse(cleaned);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < maxHttpAttempts) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
        continue;
      }
    }
  }

  throw lastError || new Error("Gemini call failed");
}

async function callGeminiStructured<T>(params: {
  uid: string;
  siteId: string;
  businessId: string;
  step: JobDoc["step"];
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
}): Promise<{ data: T; attempts: number }> {
  const secrets = getServerSecrets();
  const limit = await checkAndConsumeAiRateLimit(
    params.uid,
    AI_LIMITS.maxCallsPerUserPerHour
  );
  if (!limit.allowed) {
    throw new Error(
      `Hourly AI rate limit reached (${AI_LIMITS.maxCallsPerUserPerHour}/hour). Please try again shortly.`
    );
  }

  const startedAt = nowIso();
  let promptToUse = params.userPrompt;
  let lastValidationMsg = "";

  // Initial attempt + 1 Zod-error retry
  for (let attempt = 1; attempt <= 1 + AI_LIMITS.maxRetries; attempt++) {
    try {
      const rawJson = await fetchGeminiWithBackoff({
        apiKey: secrets.geminiApiKey,
        systemPrompt: params.systemPrompt,
        userPrompt: promptToUse,
      });

      const parsed = params.schema.safeParse(rawJson);
      if (parsed.success) {
        await recordJob({
          siteId: params.siteId,
          businessId: params.businessId,
          ownerId: params.uid,
          step: params.step,
          status: "succeeded",
          attempt,
          startedAt,
          finishedAt: nowIso(),
          error: null,
          metadata: { model: GEMINI_MODEL, mode: "gemini_api" },
        });
        return { data: parsed.data, attempts: attempt };
      }

      lastValidationMsg = JSON.stringify(parsed.error.issues.slice(0, 8));
      promptToUse = `${params.userPrompt}\n\nPREVIOUS OUTPUT FAILED ZOD SCHEMA VALIDATION:\n${lastValidationMsg}\n\nFix ALL validation errors and return valid JSON matching the exact schema.`;
    } catch (err) {
      lastValidationMsg = err instanceof Error ? err.message : String(err);
      if (attempt > AI_LIMITS.maxRetries) break;
    }
  }

  await recordJob({
    siteId: params.siteId,
    businessId: params.businessId,
    ownerId: params.uid,
    step: params.step,
    status: "failed",
    attempt: 2,
    startedAt,
    finishedAt: nowIso(),
    error: `Validation/AI failure after retry: ${lastValidationMsg}`,
    metadata: { model: GEMINI_MODEL, manualReviewRequired: true },
  });

  await flagSiteForManualReview(
    params.siteId,
    `AI ${params.step} failed validation after retry: ${lastValidationMsg}`
  );

  throw new Error(
    "AI response could not be validated after retry. This site has been flagged for manual review."
  );
}

// ============================================================================
// Deterministic Fact-Grounded Local Fallback (when GEMINI_API_KEY is unset)
// ============================================================================

function buildDeterministicSiteBrief(
  survey: SurveyData,
  slug: string
): SiteBrief {
  const mood =
    VISUAL_MOOD_OPTIONS.find((m) => m.id === survey.visualMood) ||
    VISUAL_MOOD_OPTIONS[0]!;
  const languages = resolveLanguages(survey.websiteLanguage);
  const primary = survey.preferredPrimaryColor || mood.palette.primary;
  const accent = survey.preferredAccentColor || mood.palette.accent;
  const usps = buildLocalUsps(survey);
  const validProducts = survey.products.filter((p) => p.name.trim().length > 0);
  const waNumber = normalizeWhatsappDigits(
    survey.whatsappSameAsPhone ? survey.phone : survey.whatsapp
  );

  const galleryUrls = survey.photos.map((p) => p.url);
  const heroBackdrop = resolveHeroBackdropPhoto(
    galleryUrls,
    survey.businessName,
    validProducts.map((p) => p.name)
  );
  const topProd1 = validProducts[0];
  const topProd2 = validProducts[1] || validProducts[0];

  const videoScenes = [
    {
      id: "scene_1",
      startSec: 0,
      endSec: 6,
      imageUrl: heroBackdrop,
      badge: { en: "01 · Welcome", hi: "01 · परिचय" },
      caption: {
        en: `Welcome to ${survey.businessName}, ${survey.city}`,
        hi: `${survey.businessName}, ${survey.city} में आपका स्वागत है`,
      },
      subcaption: {
        en: `Trusted ${survey.businessType} led by ${survey.ownerName}`,
        hi: `${survey.ownerName} द्वारा संचालित भरोसेमंद व्यापार`,
      },
    },
    {
      id: "scene_2",
      startSec: 6,
      endSec: 12,
      imageUrl:
        resolveProductPhoto(
          topProd1?.photo?.url || null,
          topProd1?.name || survey.businessName,
          0
        ) || heroBackdrop,
      badge: { en: "02 · Flagship Supply", hi: "02 · प्रमुख उत्पाद" },
      caption: {
        en: topProd1?.name || survey.businessName,
        hi: topProd1?.name || survey.businessName,
      },
      subcaption: {
        en:
          topProd1?.description ||
          `Direct stock & fast quote from ${survey.businessName}`,
        hi:
          topProd1?.description ||
          `${survey.businessName} से सीधे स्टॉक और रेट पाएं`,
      },
    },
    {
      id: "scene_3",
      startSec: 12,
      endSec: 18,
      imageUrl:
        resolveProductPhoto(
          topProd2?.photo?.url || null,
          topProd2?.name || survey.businessName,
          1
        ) || heroBackdrop,
      badge: { en: "03 · Full Range", hi: "03 · पूरी रेंज" },
      caption: {
        en: `${validProducts.length} Core Products & Grades Ready`,
        hi: `${validProducts.length} प्रमुख उत्पाद उपलब्ध`,
      },
      subcaption: {
        en: validProducts
          .slice(1, 4)
          .map((p) => p.name)
          .join(" • ") || survey.businessName,
        hi: validProducts
          .slice(1, 4)
          .map((p) => p.name)
          .join(" • ") || survey.businessName,
      },
    },
    {
      id: "scene_4",
      startSec: 18,
      endSec: 24,
      imageUrl: heroBackdrop,
      badge: { en: "04 · Trade Assurance", hi: "04 · भरोसे की गारंटी" },
      caption: {
        en:
          usps[0]?.en ||
          (survey.gstin ? `100% GST Billing (${survey.gstin})` : `Serving ${survey.city}`),
        hi:
          usps[0]?.hi ||
          (survey.gstin ? `पक्का GST बिल (${survey.gstin})` : `${survey.city} में सेवा`),
      },
      subcaption: {
        en:
          survey.serviceAreas.length > 0
            ? `Supplying across ${survey.serviceAreas.slice(0, 4).join(", ")}`
            : survey.fullAddress,
        hi:
          survey.serviceAreas.length > 0
            ? `सप्लाई क्षेत्र: ${survey.serviceAreas.slice(0, 4).join(", ")}`
            : survey.fullAddress,
      },
    },
    {
      id: "scene_5",
      startSec: 24,
      endSec: 30,
      imageUrl: heroBackdrop,
      badge: { en: "05 · Instant Quote", hi: "05 · तुरंत कोटेशन" },
      caption: {
        en: `Message ${survey.businessName} on WhatsApp Now`,
        hi: `आज का रेट जानने के लिए WhatsApp करें`,
      },
      subcaption: {
        en: `Call ${survey.phone} • Direct Owner Response`,
        hi: `कॉल करें ${survey.phone} • सीधा संपर्क`,
      },
    },
  ];

  const faqItems: Array<{ q: { en: string; hi: string }; a: { en: string; hi: string } }> = [
    {
      q: {
        en: "How do I get today's latest rate and stock availability?",
        hi: "आज का ताज़ा रेट और स्टॉक कैसे पता करें?",
      },
      a: {
        en: `Click any WhatsApp button or call ${survey.phone} directly. Share the product name and quantity to receive a fast quote from ${survey.ownerName}.`,
        hi: `किसी भी WhatsApp बटन पर क्लिक करें या ${survey.phone} पर कॉल करें। उत्पाद और मात्रा बताते ही आपको तुरंत रेट मिल जाएगा।`,
      },
    },
  ];

  if (survey.minimumOrderQuantity) {
    faqItems.push({
      q: {
        en: "What is the minimum order quantity (MOQ)?",
        hi: "न्यूनतम ऑर्डर मात्रा (MOQ) कितनी है?",
      },
      a: {
        en: `Our minimum order quantity is ${survey.minimumOrderQuantity}.`,
        hi: `न्यूनतम ऑर्डर मात्रा ${survey.minimumOrderQuantity} है।`,
      },
    });
  }

  if (survey.gstin) {
    faqItems.push({
      q: {
        en: "Do you provide proper GST tax invoices?",
        hi: "क्या पक्का GST बिल मिलता है?",
      },
      a: {
        en: `Yes, we provide 100% GST-compliant billing (GSTIN: ${survey.gstin}).`,
        hi: `जी हां, 100% पक्का GST बिल दिया जाता है (GSTIN: ${survey.gstin})।`,
      },
    });
  }

  if (survey.serviceAreas.length > 0) {
    faqItems.push({
      q: {
        en: "Which cities and regions do you deliver to?",
        hi: "आप किन शहरों और क्षेत्रों में सप्लाई करते हैं?",
      },
      a: {
        en: `From ${survey.city}, we actively supply across ${survey.serviceAreas.join(", ")}.`,
        hi: `${survey.city} से हम ${survey.serviceAreas.join(", ")} में नियमित सप्लाई करते हैं।`,
      },
    });
  }

  if (survey.certifications.length > 0) {
    faqItems.push({
      q: {
        en: "Are quality or mill test certifications provided?",
        hi: "क्या क्वालिटी या मिल टेस्ट सर्टिफिकेट मिलता है?",
      },
      a: {
        en: `Yes: ${survey.certifications.join(", ")}.`,
        hi: `जी हां: ${survey.certifications.join(", ")}।`,
      },
    });
  }

  const sections: SiteBrief["sections"] = [
    {
      type: "hero",
      content: {
        businessName: survey.businessName,
        city: survey.city,
        logoUrl: survey.logo?.url || null,
        catalogueUrl: survey.cataloguePdf?.url || null,
        headline: {
          en: `${survey.businessName} — ${survey.city}`,
          hi: `${survey.businessName} — ${survey.city}`,
        },
        subheadline: {
          en: `Trusted ${survey.businessType} supplying ${validProducts
            .slice(0, 3)
            .map((p) => p.name)
            .join(", ")}.`,
          hi: `${survey.city} में विश्वसनीय ${
            survey.businessType === "manufacturer"
              ? "निर्माता"
              : survey.businessType === "importer"
              ? "आयातक"
              : survey.businessType === "retailer"
              ? "रिटेलर"
              : survey.businessType === "service"
              ? "सेवा प्रदाता"
              : "व्यापारी"
          }।`,
        },
        primaryCta: { en: "Get Price on WhatsApp", hi: "WhatsApp पर रेट पूछें" },
        secondaryCta: { en: "Call Now", hi: "अभी कॉल करें" },
      },
    },
    {
      type: "video_welcome",
      content: {
        durationSeconds: 30,
        title: {
          en: `30-Second Tour: ${survey.businessName}`,
          hi: `30-सेकंड परिचय: ${survey.businessName}`,
        },
        subtitle: {
          en: `Watch how we supply ${validProducts
            .slice(0, 2)
            .map((p) => p.name)
            .join(" & ")} in ${survey.city}`,
          hi: `जानिए ${survey.city} में हमारे उत्पाद और तेज़ सेवा के बारे में`,
        },
        videoUrl: null,
        veoPrompt: `Photorealistic 16:9 commercial video showcasing ${survey.businessName} in ${survey.city}, featuring ${validProducts
          .slice(0, 3)
          .map((p) => p.name)
          .join(", ")}, clean modern Indian industrial facility, warm golden rim lighting, smooth gimbal camera pan, no text overlays.`,
        scenes: videoScenes,
      },
    },
    {
      type: "about",
      content: {
        heading: {
          en: `About ${survey.businessName}`,
          hi: `${survey.businessName} के बारे में`,
        },
        body: {
          en: `${survey.businessName} is led by ${survey.ownerName} in ${survey.city}.${
            survey.yearEstablished ? ` Established in ${survey.yearEstablished}.` : ""
          }${
            survey.serviceAreas.length > 0
              ? ` Serving ${survey.serviceAreas.join(", ")}.`
              : ""
          }`,
          hi: `${survey.city} में ${survey.ownerName} द्वारा संचालित ${survey.businessName}।${
            survey.yearEstablished ? ` स्थापना वर्ष: ${survey.yearEstablished}।` : ""
          }${
            survey.serviceAreas.length > 0
              ? ` सप्लाई क्षेत्र: ${survey.serviceAreas.join(", ")}।`
              : ""
          }`,
        },
        ownerName: survey.ownerName,
        yearEstablished: survey.yearEstablished || null,
        gstin: survey.gstin || null,
        iecCode: survey.iecCode || null,
        minimumOrderQuantity: survey.minimumOrderQuantity || null,
        serviceAreas: survey.serviceAreas,
      },
    },
    {
      type: "products",
      content: {
        heading: { en: "Our Products & Services", hi: "हमारे उत्पाद और सेवाएं" },
        ctaLabel: { en: "Enquire on WhatsApp", hi: "WhatsApp पूछताछ" },
        items: validProducts.map((p) => ({
          id: p.id,
          name: { en: p.name, hi: p.name },
          description: {
            en: p.description || `${p.name} available from ${survey.businessName}.`,
            hi: p.description || `${survey.businessName} से ${p.name} उपलब्ध है।`,
          },
          priceInr: p.priceOnRequest ? "" : p.priceInr || "",
          priceOnRequest: p.priceOnRequest,
          photoUrl: p.photo?.url || null,
        })),
      },
    },
    {
      type: "how_it_works",
      content: {
        heading: {
          en: "How Ordering Works in 3 Simple Steps",
          hi: "3 आसान चरणों में ऑर्डर करें",
        },
        steps: [
          {
            step: "01",
            title: { en: "Share Your Requirement", hi: "अपनी आवश्यकता भेजें" },
            desc: {
              en: "Tap WhatsApp or submit the quick enquiry form with product size & quantity.",
              hi: "WhatsApp या पूछताछ फॉर्म में उत्पाद का नाम और मात्रा लिखें।",
            },
          },
          {
            step: "02",
            title: { en: "Get Exact Rate & Stock", hi: "तुरंत सही रेट जानें" },
            desc: {
              en: `Receive transparent pricing${
                survey.gstin ? " with 100% GST billing" : ""
              } directly from ${survey.ownerName}.`,
              hi: `${survey.ownerName} से सीधे सही कीमत${
                survey.gstin ? " और पक्का GST बिल" : ""
              } की जानकारी पाएं।`,
            },
          },
          {
            step: "03",
            title: { en: "Fast Dispatch & Delivery", hi: "समय पर डिलीवरी" },
            desc: {
              en:
                survey.serviceAreas.length > 0
                  ? `Reliable dispatch across ${survey.serviceAreas.slice(0, 4).join(", ")}.`
                  : `Fast pickup or local delivery from ${survey.city}.`,
              hi:
                survey.serviceAreas.length > 0
                  ? `${survey.serviceAreas.slice(0, 4).join(", ")} में सुरक्षित और तेज़ डिस्पैच।`
                  : `${survey.city} से तेज़ डिलीवरी।`,
            },
          },
        ],
      },
    },
  ];

  if (usps.length > 0) {
    sections.push({
      type: "usp",
      content: {
        heading: { en: "Why Choose Us", hi: "हमें क्यों चुनें" },
        items: usps,
      },
    });
  }

  // Only include certifications section if real certifications exist in survey
  if (survey.certifications.length > 0 || survey.gstin || survey.iecCode) {
    sections.push({
      type: "certifications",
      content: {
        heading: { en: "Trade & Quality Credentials", hi: "व्यापार और गुणवत्ता प्रमाण" },
        certifications: survey.certifications,
        gstin: survey.gstin || null,
        iecCode: survey.iecCode || null,
      },
    });
  }

  // Only include gallery section if real photos were uploaded
  if (survey.photos.length > 0) {
    sections.push({
      type: "gallery",
      content: {
        heading: { en: "Shop & Product Gallery", hi: "हमारी गैलरी" },
        photos: survey.photos.map((ph) => ({
          id: ph.id,
          url: ph.url,
          caption: ph.name,
        })),
      },
    });
  }

  sections.push(
    {
      type: "faq",
      content: {
        heading: {
          en: "Frequently Asked Questions",
          hi: "अक्सर पूछे जाने वाले सवाल",
        },
        items: faqItems,
      },
    },
    {
      type: "enquiry",
      content: {
        heading: { en: "Send an Enquiry", hi: "सीधे पूछताछ भेजें" },
        submitLabel: { en: "Request Callback & Quote", hi: "कोटेशन मंगाएं" },
      },
    },
    {
      type: "map",
      content: {
        heading: { en: "Find Us", hi: "हमारा पता और मैप" },
        address: survey.fullAddress,
        city: survey.city,
        mapsUrl: survey.googleMapsLink || "",
      },
    },
    {
      type: "contact",
      content: {
        heading: { en: "Contact Details", hi: "संपर्क करें" },
        catalogueUrl: survey.cataloguePdf?.url || null,
      },
    }
  );

  const brief: SiteBrief = {
    templateId: pickDefaultTemplate(survey),
    palette: {
      primary,
      secondary: mood.palette.secondary,
      accent,
      background: mood.palette.background,
      text: "#0F172A",
    },
    fonts: {
      heading: "Plus Jakarta Sans",
      body: "Inter",
    },
    language: languages,
    seo: {
      title: `${survey.businessName} | ${survey.city}`,
      metaDescription: `${survey.businessName} in ${survey.city}. Contact ${survey.ownerName} on WhatsApp ${survey.phone} for ${validProducts
        .slice(0, 3)
        .map((p) => p.name)
        .join(", ")}.`.slice(0, 158),
      keywords: [
        survey.businessName,
        survey.city,
        survey.businessType,
        ...validProducts.slice(0, 5).map((p) => p.name),
      ],
    },
    sections,
    contact: {
      phone: survey.phone,
      whatsapp: waNumber,
      whatsappPrefill: `Namaste ${survey.businessName}, I saw your website and want details about your products.`,
      instagram: survey.instagramHandle || "",
      facebook: survey.facebookPage || "",
      email: survey.email || "",
      address: survey.fullAddress,
      mapsUrl: survey.googleMapsLink || "",
    },
    schemaOrg: buildLocalSchemaOrg(survey, slug),
  };

  return SiteBriefSchema.parse(brief);
}

function buildDeterministicCopywriting(survey: SurveyData): CopywritingOutput {
  const validProducts = survey.products.filter((p) => p.name.trim().length > 0);
  const topNames = validProducts
    .slice(0, 3)
    .map((p) => p.name)
    .join(", ");

  const copy: CopywritingOutput = {
    hero: {
      headline: {
        en: `Quality ${validProducts[0]?.name || survey.businessType} in ${survey.city}`,
        hi: `${survey.city} में भरोसेमंद ${validProducts[0]?.name || survey.businessName}`,
      },
      subheadline: {
        en: `${survey.businessName} supplies ${topNames || "verified products"} with direct WhatsApp quotes and reliable dispatch${
          survey.serviceAreas.length > 0
            ? ` across ${survey.serviceAreas.slice(0, 4).join(", ")}`
            : ""
        }.`,
        hi: `${survey.businessName} से सीधे WhatsApp पर सही रेट और समय पर डिलीवरी पाएं। प्रमुख उत्पाद: ${topNames || survey.businessName}।`,
      },
      primaryCta: {
        en: "WhatsApp for Best Rate",
        hi: "WhatsApp पर रेट जानें",
      },
      secondaryCta: {
        en: "Call Owner Directly",
        hi: "सीधे फ़ोन करें",
      },
    },
    about: {
      heading: {
        en: `About ${survey.businessName}`,
        hi: `${survey.businessName} का परिचय`,
      },
      body: {
        en: `Managed by ${survey.ownerName} in ${survey.city}, ${survey.businessName} serves buyers looking for dependable ${topNames || "products & services"}.${
          survey.yearEstablished ? ` Serving customers since ${survey.yearEstablished}.` : ""
        }${
          survey.minimumOrderQuantity
            ? ` Minimum order: ${survey.minimumOrderQuantity}.`
            : ""
        }`,
        hi: `${survey.city} में ${survey.ownerName} द्वारा संचालित ${survey.businessName} ग्राहकों को उच्च गुणवत्ता वाले उत्पाद प्रदान करता है।${
          survey.yearEstablished ? ` वर्ष ${survey.yearEstablished} से आपकी सेवा में।` : ""
        }${
          survey.minimumOrderQuantity
            ? ` न्यूनतम ऑर्डर: ${survey.minimumOrderQuantity}।`
            : ""
        }`,
      },
    },
    productsSection: {
      heading: {
        en: "Products & Price Enquiry",
        hi: "हमारे उत्पाद और कीमत पूछताछ",
      },
      ctaLabel: {
        en: "Ask Price on WhatsApp",
        hi: "WhatsApp पर कीमत पूछें",
      },
      items: validProducts.map((p) => ({
        id: p.id,
        name: { en: p.name, hi: p.name },
        description: {
          en:
            p.description.trim() ||
            `Supplied by ${survey.businessName}, ${survey.city}. Contact on WhatsApp for latest stock and rates.`,
          hi:
            p.description.trim() ||
            `${survey.businessName}, ${survey.city} से उपलब्ध। ताज़ा स्टॉक और रेट के लिए WhatsApp करें।`,
        },
      })),
    },
    enquirySection: {
      heading: {
        en: "Request a Quick Quote",
        hi: "तुरंत कोटेशन मांगें",
      },
      submitLabel: {
        en: "Send Enquiry to Owner",
        hi: "मालिक को पूछताछ भेजें",
      },
    },
    whatsappPrefill: `Namaste ${survey.businessName}, I visited your website and would like a quote.`,
  };

  return CopywritingOutputSchema.parse(copy);
}

function mergeCopyIntoBrief(
  brief: SiteBrief,
  copy: CopywritingOutput
): SiteBrief {
  const updatedSections = brief.sections.map((section) => {
    if (section.type === "hero") {
      return {
        ...section,
        content: {
          ...section.content,
          headline: copy.hero.headline,
          subheadline: copy.hero.subheadline,
          primaryCta: copy.hero.primaryCta,
          secondaryCta: copy.hero.secondaryCta,
        },
      };
    }
    if (section.type === "about") {
      return {
        ...section,
        content: {
          ...section.content,
          heading: copy.about.heading,
          body: copy.about.body,
        },
      };
    }
    if (section.type === "products") {
      const existingItems = Array.isArray(section.content.items)
        ? (section.content.items as Array<Record<string, unknown>>)
        : [];
      const mergedItems = existingItems.map((item) => {
        const match = copy.productsSection.items.find(
          (c) => c.id === String(item.id || "")
        );
        return match
          ? {
              ...item,
              name: match.name,
              description: match.description,
            }
          : item;
      });
      return {
        ...section,
        content: {
          ...section.content,
          heading: copy.productsSection.heading,
          ctaLabel: copy.productsSection.ctaLabel,
          items: mergedItems,
        },
      };
    }
    if (section.type === "enquiry") {
      return {
        ...section,
        content: {
          ...section.content,
          heading: copy.enquirySection.heading,
          submitLabel: copy.enquirySection.submitLabel,
        },
      };
    }
    return section;
  });

  return SiteBriefSchema.parse({
    ...brief,
    sections: updatedSections,
    contact: {
      ...brief.contact,
      whatsappPrefill: copy.whatsappPrefill,
    },
  });
}

// ============================================================================
// Public Phase 2 Pipeline Functions
// ============================================================================

export async function generateSiteBriefAndCopy(params: {
  uid: string;
  siteId: string;
  businessId: string;
  slug: string;
  survey: SurveyData;
}): Promise<{ brief: SiteBrief; aiMode: "gemini_api" | "local_fallback" }> {
  const secrets = getServerSecrets();
  const baseTemplateBrief = buildDeterministicSiteBrief(params.survey, params.slug);

  if (!secrets.geminiApiKey) {
    const copy = buildDeterministicCopywriting(params.survey);
    const merged = mergeCopyIntoBrief(baseTemplateBrief, copy);
    const ts = nowIso();
    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "brief_generate",
      status: "succeeded",
      attempt: 1,
      startedAt: ts,
      finishedAt: ts,
      error: null,
      metadata: { mode: "local_fallback", templateId: merged.templateId },
    });
    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "copywrite",
      status: "succeeded",
      attempt: 1,
      startedAt: ts,
      finishedAt: ts,
      error: null,
      metadata: { mode: "local_fallback", languages: merged.language },
    });
    return { brief: merged, aiMode: "local_fallback" };
  }

  // Call 1: Gemini Brief Agent -> SiteBrief JSON (using recurring prompt registry)
  const briefSystemPrompt = `${BRIEF_AGENT_SYSTEM_PROMPT}\n\n${HERO_VIDEO_STORYBOARD_PROMPT}`;

  const briefUserPrompt = `Survey data:\n${JSON.stringify(params.survey)}\n\nTarget slug: ${params.slug}\n\nBase structural reference (keep all uploaded photoUrl / logoUrl / catalogueUrl URLs verbatim if present):\n${JSON.stringify(
    baseTemplateBrief
  )}`;

  const { data: generatedBrief } = await callGeminiStructured({
    uid: params.uid,
    siteId: params.siteId,
    businessId: params.businessId,
    step: "brief_generate",
    systemPrompt: briefSystemPrompt,
    userPrompt: briefUserPrompt,
    schema: SiteBriefSchema,
  });

  // Call 2: Gemini Copywriting Agent -> localized short & plain Indian SMB copy
  const copySystemPrompt = `${COPYWRITING_AGENT_SYSTEM_PROMPT}\n\nTarget languages: ${generatedBrief.language.join(
    " and "
  )}.\nReturn valid JSON matching CopywritingOutputSchema.`;

  const copyUserPrompt = `Survey:\n${JSON.stringify(
    params.survey
  )}\n\nOutput JSON with keys: hero {headline {en, hi}, subheadline {en, hi}, primaryCta {en, hi}, secondaryCta {en, hi}}, about {heading {en, hi}, body {en, hi}}, productsSection {heading {en, hi}, ctaLabel {en, hi}, items [{id, name {en, hi}, description {en, hi}}]}, enquirySection {heading {en, hi}, submitLabel {en, hi}}, whatsappPrefill.`;

  const { data: copyOutput } = await callGeminiStructured({
    uid: params.uid,
    siteId: params.siteId,
    businessId: params.businessId,
    step: "copywrite",
    systemPrompt: copySystemPrompt,
    userPrompt: copyUserPrompt,
    schema: CopywritingOutputSchema,
  });

  const merged = mergeCopyIntoBrief(generatedBrief, copyOutput);
  return { brief: merged, aiMode: "gemini_api" };
}

export async function editSiteBriefFromChat(params: {
  uid: string;
  siteId: string;
  businessId: string;
  currentBrief: SiteBrief;
  survey: SurveyData | null;
  changeRequest: string;
}): Promise<{ brief: SiteBrief; aiMode: "gemini_api" | "local_fallback" }> {
  const secrets = getServerSecrets();

  if (!secrets.geminiApiKey) {
    // Fact-grounded local fallback chat edit interpreter
    const reqLower = params.changeRequest.toLowerCase();
    let updated: SiteBrief = structuredClone(params.currentBrief);

    if (reqLower.includes("atelier") || reqLower.includes("industrial")) {
      updated.templateId = "atelier-industrial";
    } else if (reqLower.includes("bazaar") || reqLower.includes("classic")) {
      updated.templateId = "bazaar-classic";
    } else if (reqLower.includes("corporate") || reqLower.includes("edge")) {
      updated.templateId = "corporate-edge";
    }

    // Check if user wants the hero focused on a specific product or topic
    const aboutHeroMatch = params.changeRequest.match(
      /(?:hero|headline|title|banner).*?(?:about|on|focus on|highlight)\s+(.+)/i
    );
    if (aboutHeroMatch && aboutHeroMatch[1]) {
      const topic = aboutHeroMatch[1].replace(/[.!?]+$/, "").trim();
      const bizName = params.survey?.businessName || "Our Business";
      const city = params.survey?.city || "";
      updated = {
        ...updated,
        sections: updated.sections.map((sec) => {
          if (sec.type !== "hero") return sec;
          return {
            ...sec,
            content: {
              ...sec.content,
              headline: {
                en: `${topic.charAt(0).toUpperCase() + topic.slice(1)} — ${bizName}`,
                hi: `${topic} — ${bizName}`,
              },
              subheadline: {
                en: `Direct supply of ${topic} from ${bizName}${
                  city ? ` in ${city}` : ""
                }. Request today's rate on WhatsApp.`,
                hi: `${bizName}${
                  city ? `, ${city}` : ""
                } से सीधे ${topic} की सप्लाई। आज का रेट WhatsApp पर पाएं।`,
              },
            },
          };
        }),
      };
    }

    const validated = SiteBriefSchema.parse(updated);
    const ts = nowIso();
    await recordJob({
      siteId: params.siteId,
      businessId: params.businessId,
      ownerId: params.uid,
      step: "brief_chat_edit",
      status: "succeeded",
      attempt: 1,
      startedAt: ts,
      finishedAt: ts,
      error: null,
      metadata: { mode: "local_fallback", changeRequest: params.changeRequest },
    });
    return { brief: validated, aiMode: "local_fallback" };
  }

  const systemPrompt = CHAT_EDIT_SYSTEM_PROMPT;

  const userPrompt = `Owner's change request: "${params.changeRequest}"\n\nOriginal Survey facts:\n${JSON.stringify(
    params.survey || {}
  )}\n\nCurrent SiteBrief JSON:\n${JSON.stringify(
    params.currentBrief
  )}\n\nReturn the complete updated SiteBrief JSON.`;

  const { data } = await callGeminiStructured({
    uid: params.uid,
    siteId: params.siteId,
    businessId: params.businessId,
    step: "brief_chat_edit",
    systemPrompt,
    userPrompt,
    schema: SiteBriefSchema,
  });

  return { brief: data, aiMode: "gemini_api" };
}
