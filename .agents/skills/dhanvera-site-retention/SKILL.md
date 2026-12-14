---
name: dhanvera-site-retention
description: >-
  Recurring architecture and prompt guidelines for Dhanvera Sites: 30-second
  welcome/hero product video (Google Veo + interactive reel fallback) and
  customer-retention psychology sections grounded strictly in survey facts.
---

# Dhanvera Site Retention & Google Video Skill

Use this skill whenever generating, editing, or upgrading client business websites in **Dhanvera Sites**.

## Core Guardrails (Never Violate)
1. **JSON-Only AI Output**: Gemini must NEVER emit raw HTML/JSX. Output strictly validated `SiteBrief` JSON (`SiteBriefSchema` in `src/types/models.ts`).
2. **Zero Hallucination**: Use ONLY facts from the owner's survey (`businessName`, `ownerName`, `products`, `uspChips`, `customUsps`, `city`, `fullAddress`, `serviceAreas`, `gstin`, `iecCode`, `certifications`, `yearEstablished`, `minimumOrderQuantity`, uploaded photos). Never invent testimonials, star ratings, client logos, awards, or years.
3. **Single Model Constants**: Keep `GEMINI_MODEL` and `GEMINI_VIDEO_MODEL` centralized in `src/config/ai.ts`.

## 30-Second Hero / Welcome Video Standard
Every site includes a `video_welcome` section (`durationSeconds: 30`) directly integrated into the top experience:
- **5 Timed Chapters (6 seconds each = 30s)**:
  1. `0-6s`: Welcome hook — business identity, city, and core promise.
  2. `6-12s`: Flagship product #1 spotlight with photo & grade/benefit.
  3. `12-18s`: Product range breadth (products #2 & #3).
  4. `18-24s`: Trust & verification (only real survey credentials: GST billing, exact weight, certifications, dispatch speed).
  5. `24-30s`: Direct WhatsApp & call-to-action invitation.
- **Google Veo Integration (`src/server/video-generator.ts`)**:
  - Uses `GEMINI_VIDEO_MODEL` via server-side `GEMINI_API_KEY` (`predictLongRunning`) with timeout, job logging (`jobs` collection step `video_generate`), and fallback to the 30-second interactive multi-scene `HeroVideoPlayer` reel when API key or video file isn't attached yet.

## Customer Retention Psychology Sections
Every site maximizes visitor engagement and enquiry conversion through:
1. **`how_it_works` (3-Step Buying Clarity)**: Reduces B2B/retail friction (*Send Requirement -> Receive Today's Rate & GST Quote -> Fast Dispatch*).
2. **`faq` (Objection-Busting Accordion)**: Answers real buyer questions (MOQ, GST invoice, delivery coverage, certifications, pricing) using only verified survey fields.
3. **Interactive Product Quick-Select Chips in `EnquiryForm`**: One-tap product prefill reduces typing effort on mobile phones.

## Recurring Runtime Prompts
All runtime prompts live in `src/config/prompts.ts` and are automatically applied on every new site generation (`generateSiteBriefAndCopy`) and chat edit (`editSiteBriefFromChat`).
