# Dhanvera Sites — Phases 1 & 2

AI website builder that turns a 3-minute Indian SMB business survey into a live, mobile-first business website with WhatsApp and Instagram contact options.

## What Was Built

### Phase 1: Auth, Survey & Data Model
- **Authentication & Roles**: Firebase Auth (Google Sign-In + Phone OTP) with server-verified ID tokens (`src/server/auth.ts`), `owner` vs `admin` roles, and automatic Local Preview Mode fallback when Firebase keys are not set.
- **Mobile-First Bilingual Survey (English & हिंदी)**: 10 one-question-per-screen steps + Review (`src/components/SurveyWizard.tsx`), debounced save-and-resume, file uploads (logo, up to 10 photos, catalogue PDF), 6 visual mood thumbnails, and 3 preferred domain inputs.
- **Firestore Data Model & Rules**: All 9 collections (`users`, `businesses`, `surveys`, `siteBriefs`, `sites`, `orders`, `domains`, `enquiries`, `jobs`) in `src/types/models.ts`, plus `firestore.rules`, `storage.rules`, and `firestore.indexes.json`.

### Phase 2: Brief Agent, Templates, Preview & Chat Edits
- **Gemini Brief Agent + Copywriting (`src/server/ai-generator.ts`)**:
  - Model name isolated in `src/config/ai.ts` (`GEMINI_MODEL`).
  - Two-step AI pipeline: (1) Brief Agent generates `SiteBrief` JSON strictly from survey facts (never inventing testimonials, awards, certifications, or numbers); (2) Copywriting Agent writes short, plain Indian SMB copy in English, Hindi, or both.
  - Every Gemini response is validated against `SiteBriefSchema` / `CopywritingOutputSchema` (Zod); on failure it retries once with the validation errors, then flags `manualReviewRequired` and logs to `jobs`.
  - Timeout (`25s`), retry backoff, per-user hourly rate limiting (`20/hr`), and deterministic local fallback when `GEMINI_API_KEY` is unset.
- **Section Library & 3 Templates (`src/components/site/`)**:
  - Shared `SectionLibrary.tsx` reused across 3 templates: `AtelierIndustrialTemplate`, `BazaarClassicTemplate`, and `CorporateEdgeTemplate`.
  - Every template includes floating WhatsApp (`https://wa.me/...`), Instagram link, click-to-call (`tel:`), enquiry form (`POST /api/enquiries` saving to `enquiries` + recording owner notification job), lazy-loaded Google Maps embed, `LocalBusiness` JSON-LD, Open Graph metadata, `/sitemap.xml`, and `/robots.txt`.
- **Preview & Chat Edits (`/s/[slug]`)**:
  - Preview banner (`src/components/site/PreviewShell.tsx`), plain-language AI chat editor (`POST /api/sites/[siteId]/chat`) modifying `SiteBrief` JSON only, and immutable version history with one-click rollback (`POST /api/sites/[siteId]/rollback`).

## What Is Stubbed / Deferred to Phases 3 & 4
- **Phase 3**: Razorpay Checkout & server signature verification, `DomainService` (`MockDomainService` + ResellerClub adapter), multi-tenant `Host` header routing, `HostingService` stub, and live WhatsApp/email notifications.
- **Phase 4**: Admin dashboard, job timeline & failed-step re-runs, analytics, and SEO extras.
- **Local Fallbacks**: Local JSON persistence (`.dhanvera-local-db.json`), disk uploads (`public/demo-uploads/`), and deterministic local brief/copy fallback when `FIREBASE_*` or `GEMINI_API_KEY` are unset.

## Running & Testing Locally

```bash
npm install
npm run seed      # Seeds "Shree Ganesh Steel Traders, Hisar" + generates v1 SiteBrief
npm run dev       # Starts http://localhost:3000
```

1. Open `http://localhost:3000` (check mobile viewport `390x844`).
2. Sign in as Demo Business Owner and click **Open Preview** (or visit `http://localhost:3000/s/shree-ganesh-steel-hisar`).
3. Test the visitor **EN / हिंदी** switcher, floating WhatsApp link, enquiry form submission, and **Edit via Chat / Versions** (e.g., `"Make the hero about our steel pipes"`, switching between the 3 templates, and rolling back to `v1`).
