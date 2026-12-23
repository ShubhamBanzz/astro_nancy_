"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  Database,
  Flame,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { CONSULTATION_BRAND, buildWhatsappCircleUrl } from "@/config/consultation";
import { MarqueeTicker, Reveal } from "@/components/site/MotionPrimitives";
import type { SessionType } from "@/types/consultation";
import {
  ClarityDiagnostic,
  type DiagnosticPrescription,
} from "./ClarityDiagnostic";
import {
  ConsultationIntakeForm,
  type ConsultationPreFill,
} from "./ConsultationIntakeForm";
import { VedicBeliefVideo } from "./VedicBeliefVideo";
import { SocialLinks } from "./SocialLinks";

const MARQUEE_ITEMS = [
  "Kundali Timing × Modern Career Strategy",
  "Zero-Demolition WFH & Apartment Vastu",
  "Built for Corporate Teams & Young Youth",
  "Zero Fear · Zero Gemstone Upsells",
  "Google Cloud Storage Encrypted Client Vault",
  "Direct 1:1 WhatsApp Follow-Up & Clarity Circle",
];

const SESSION_TIERS: {
  id: SessionType;
  badge: string;
  title: string;
  idealFor: string;
  deliverables: string[];
  accent: string;
}[] = [
  {
    id: "kundali_career_strategy",
    badge: "Most Popular · Corporate",
    title: "Kundali × Career & Timing Strategy",
    idealFor:
      "Engineers, PMs, analysts, and young leads weighing a job switch, promotion, or burnout reset.",
    deliverables: [
      "12-month Dasha & transit leverage calendar",
      "Role-fit & communication style decoding",
      "30-day visibility & boundary life-skill playbook",
    ],
    accent: "amber",
  },
  {
    id: "wfh_vastu_audit",
    badge: "Rented Flat Friendly",
    title: "WFH & Modern Apartment Vastu Audit",
    idealFor:
      "Remote workers, founders & young couples in rented apartments or PGs seeking calm focus.",
    deliverables: [
      "Desk orientation & light-flow alignment (no demolition)",
      "Sleep & recovery zone optimization",
      "15-minute spatial habit reset checklist",
    ],
    accent: "emerald",
  },
  {
    id: "life_skill_360_reset",
    badge: "Deep Transformation",
    title: "360° Kundali + Vastu + Life-Skills Reset",
    idealFor:
      "Major life crossroads: startup leap, relocation, relationship clarity, or post-burnout rebuild.",
    deliverables: [
      "Full natal chart + apartment floor-plan synthesis",
      "Custom cognitive & habit architecture plan",
      "14-day private WhatsApp check-in support",
    ],
    accent: "stone",
  },
];

const FAQS = [
  {
    q: "I'm rational and work in corporate/tech. Do I have to believe in superstition or buy expensive gemstones?",
    a: "Never. We treat Vedic astrology as structured behavioral & timing telemetry—and Vastu as spatial cognitive ergonomics. There are zero fear-based rituals, zero dosh panic, and zero gemstone upsells. Every insight is paired with modern psychology and practical life skills.",
  },
  {
    q: "Can Vastu actually work if I live in a rented flat, 1BHK, or shared PG?",
    a: "Yes. 90% of our corporate and young clients live in rented apartments. We never ask you to break walls. We work with desk direction, natural light, color balance, clutter zones, and sleep orientation that you can adjust in 15 minutes.",
  },
  {
    q: "How is my birth chart, floor plan, and personal challenge data stored?",
    a: "Your intake profile JSON and optional Kundali PDF or floor-plan uploads are stored privately via our Google Cloud Storage integration (with a local encrypted vault fallback in development) and used exclusively to prepare your 1:1 consultation.",
  },
  {
    q: "What happens when I join the WhatsApp Clarity Circle or submit the form?",
    a: "Submitting the form saves your profile and generates a pre-filled WhatsApp message with your Reference ID so you can confirm a slot immediately. Joining the Clarity Circle gives you one concise, non-spam Monday note combining weekly planetary focus with one modern productivity or emotional regulation tool.",
  },
];

export function VedicConsultationLanding() {
  const [prefill, setPrefill] = useState<ConsultationPreFill | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [storageStatus, setStorageStatus] = useState<{
    configured: boolean;
    bucketName: string | null;
  } | null>(null);
  const [circleName, setCircleName] = useState("");
  const [circleJoining, setCircleJoining] = useState(false);
  const [circleJoinedMsg, setCircleJoinedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/consultations")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.storageStatus) {
          setStorageStatus({
            configured: Boolean(data.storageStatus.configured),
            bucketName: data.storageStatus.bucketName || null,
          });
        }
      })
      .catch(() => {});
  }, []);

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleApplyPrescription(p: DiagnosticPrescription) {
    setPrefill({
      audienceTrack: p.audienceTrack,
      challengeFocus: p.challengeFocus,
      sessionType: p.sessionType,
      diagnosticSummary: p.summary,
    });
    scrollToSection("book");
  }

  function handleSelectTier(sessionType: SessionType) {
    setPrefill((prev) => ({
      audienceTrack: prev?.audienceTrack || "corporate_professional",
      challengeFocus: prev?.challengeFocus || "career_plateau",
      sessionType,
      diagnosticSummary:
        prev?.diagnosticSummary || `Selected session: ${sessionType.replace(/_/g, " ")}`,
    }));
    scrollToSection("book");
  }

  async function handleJoinWhatsappCircle(
    source: "circle_card" | "floating_button" | "hero_cta"
  ) {
    setCircleJoining(true);
    setCircleJoinedMsg(null);
    const fallbackUrl = buildWhatsappCircleUrl();

    try {
      const res = await fetch("/api/whatsapp/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: circleName || "Visitor",
          audienceTrack: prefill?.audienceTrack || "corporate_professional",
          source,
        }),
      });
      const json = await res.json().catch(() => null);
      const targetUrl = json?.whatsappUrl || fallbackUrl;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      if (source === "circle_card") {
        setCircleJoinedMsg(
          "WhatsApp invite opened! Say hi in chat to receive Monday's Vedic × Life-Skill note."
        );
      }
    } catch {
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    } finally {
      setCircleJoining(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-stone-900 selection:bg-amber-200 selection:text-stone-950">
      {/* Warm Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF6F0]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-md shadow-amber-900/15">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-stone-900 sm:text-base">
                {CONSULTATION_BRAND.brandName}
              </div>
              <div className="text-[11px] font-medium text-stone-500">
                Kundali · Astrology · Vastu Expert
              </div>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-stone-600 md:flex">
            <a href="#video" className="transition hover:text-stone-950">
              30s Explainer
            </a>
            <a href="#diagnostic" className="transition hover:text-stone-950">
              Clarity Preview
            </a>
            <a href="#method" className="transition hover:text-stone-950">
              Method & Mentor
            </a>
            <a href="#sessions" className="transition hover:text-stone-950">
              Sessions
            </a>
            <a href="#faq" className="transition hover:text-stone-950">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleJoinWhatsappCircle("hero_cta")}
              className="hidden items-center gap-1.5 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
              <span>Join WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("book")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-stone-800 sm:text-sm"
            >
              <span>Book 1:1 Session</span>
              <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-20">
        {/* Warm ambient glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl" />
        <div className="pointer-events-none absolute top-24 right-10 h-80 w-80 rounded-full bg-emerald-300/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-700/20 bg-amber-100/70 px-3.5 py-1.5 text-xs font-bold text-amber-950">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              <span>For Corporate Employees, Founders & Young Youth</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.12] font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.4rem]">
              Not Just Kundali Remedies.{" "}
              <span className="bg-gradient-to-r from-amber-700 via-orange-600 to-emerald-800 bg-clip-text text-transparent">
                Life Skills + Vedic Clarity
              </span>{" "}
              for Modern Decisions.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              Burnout, career plateaus, switch anxiety, and restless WFH spaces aren’t solved by fear or expensive stones. We combine <strong>Vedic Kundali timing</strong> and <strong>zero-demolition Vastu</strong> with <strong>modern cognitive life skills</strong>—so you move forward with grounded confidence.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("book")}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-900/15 transition hover:bg-amber-700"
              >
                <span>Start Consultation Intake</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => void handleJoinWhatsappCircle("hero_cta")}
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-800/25 bg-white px-5 py-3.5 text-sm font-bold text-emerald-900 shadow-xs transition hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                <span>Join WhatsApp Clarity Circle</span>
              </button>

              <a
                href="#video"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-bold text-stone-700 underline underline-offset-4 hover:text-amber-800"
              >
                Watch 30s Explainer
              </a>
            </div>

            {/* Psychology-grounded trust strip */}
            <div className="grid grid-cols-1 gap-3 pt-3 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5">
                <Database className="h-4 w-4 shrink-0 text-amber-700" />
                <span className="text-xs font-semibold text-stone-700">
                  Google Storage Private Client Vault
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5">
                <Brain className="h-4 w-4 shrink-0 text-emerald-700" />
                <span className="text-xs font-semibold text-stone-700">
                  Chart + Habit & Career Playbook
                </span>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200/80 bg-white/80 px-3.5 py-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-stone-700" />
                <span className="text-xs font-semibold text-stone-700">
                  Zero Dogma or Gemstone Upsells
                </span>
              </div>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-2.5 shadow-2xl shadow-stone-900/10">
              <img
                src="/images/vedic/hero-desk.jpg"
                alt="Warm sunlit modern work-from-home desk with Vastu brass compass and natal chart notebook"
                className="aspect-[16/11] w-full rounded-[1.5rem] object-cover"
              />
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#FAF6F0] p-3.5">
                  <div className="text-[11px] font-bold tracking-wider text-amber-800 uppercase">
                    Kundali Telemetry
                  </div>
                  <div className="mt-1 text-xs font-semibold text-stone-800">
                    Spot high-leverage career & pivot windows
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50/70 p-3.5">
                  <div className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
                    WFH Vastu Flow
                  </div>
                  <div className="mt-1 text-xs font-semibold text-stone-800">
                    15-min desk & light alignment for calm focus
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smooth Marquee */}
      <MarqueeTicker items={MARQUEE_ITEMS} accentColor="#D97706" />

      {/* 30-Second Short Animated Belief Explainer Video */}
      <section id="video" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <div className="mx-auto mb-8 max-w-3xl text-center">
            <span className="text-xs font-bold tracking-widest text-amber-800 uppercase">
              30-Second Animated Explainer
            </span>
            <h2 className="font-serif mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
              Why Combining Kundali, Vastu & Life Skills Actually Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Built for analytical minds. Watch how timing diagnostics and spatial calm turn anxious guesswork into structured 30-day execution.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <VedicBeliefVideo
            onBookClick={() => scrollToSection("book")}
            onJoinWhatsapp={() => void handleJoinWhatsappCircle("hero_cta")}
          />
        </Reveal>
      </section>

      {/* Interactive Consumer-Psychology Diagnostic */}
      <section id="diagnostic" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <ClarityDiagnostic onApplyToForm={handleApplyPrescription} />
        </Reveal>
      </section>

      {/* Method & Expert Mentor */}
      <section id="method" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Reveal>
          <div className="rounded-[2.2rem] border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/5 sm:p-10">
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700">
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  Meet Your Consultation Mentor
                </span>
                <h2 className="font-serif mt-3 text-3xl font-bold text-stone-900 sm:text-4xl">
                  {CONSULTATION_BRAND.expertName}
                </h2>
                <p className="mt-1 text-xs font-semibold tracking-wide text-amber-800 uppercase">
                  {CONSULTATION_BRAND.expertCredentials}
                </p>
              </div>

              <p className="max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
                “Most young professionals don’t reject Vedic wisdom—they reject fatalism. When your chart tells us you’re in a high-pressure Saturn or Rahu phase, the answer isn’t panic. It’s pairing that exact timing insight with cognitive boundary skills and a calmer workspace so you win through the cycle.”
              </p>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#FAF6F0] p-4">
                  <Flame className="h-5 w-5 text-amber-700" />
                  <h3 className="mt-2 text-sm font-bold text-stone-900">
                    1. Timing (Kundali)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Dasha & transit mapping to time job switches, investments, and tough conversations.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF6F0] p-4">
                  <Compass className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-2 text-sm font-bold text-stone-900">
                    2. Space (Vastu)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Renter-safe WFH desk & bedroom alignment for deep focus and deeper sleep.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF6F0] p-4">
                  <Brain className="h-5 w-5 text-orange-700" />
                  <h3 className="mt-2 text-sm font-bold text-stone-900">
                    3. Agency (Life Skills)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    Habit stacks, burnout recovery rituals, and crisp communication frameworks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Consultation Tiers */}
      <section id="sessions" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-bold tracking-widest text-amber-800 uppercase">
              Structured 1:1 Formats
            </span>
            <h2 className="font-serif mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
              Clear Outcomes. Zero Hidden Upsells.
            </h2>
            <p className="mt-2.5 text-sm text-stone-600 sm:text-base">
              Pick the session built for your current milestone. Every session includes a written action summary shared on WhatsApp.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-3">
          {SESSION_TIERS.map((tier, idx) => (
            <Reveal key={tier.id} delayMs={idx * 70}>
              <div className="flex h-full flex-col justify-between rounded-[2rem] border border-stone-200 bg-white p-6 shadow-lg shadow-stone-900/5 transition hover:-translate-y-0.5 hover:shadow-xl sm:p-7">
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold ${
                      tier.accent === "amber"
                        ? "bg-amber-100 text-amber-900"
                        : tier.accent === "emerald"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-100 text-stone-800"
                    }`}
                  >
                    {tier.badge}
                  </span>

                  <h3 className="font-serif mt-4 text-2xl font-bold text-stone-900">
                    {tier.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-stone-600">
                    {tier.idealFor}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-4">
                    {tier.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2.5 text-xs font-medium text-stone-700 sm:text-sm"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTier(tier.id)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-900 bg-stone-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-stone-800 sm:text-sm"
                >
                  <Briefcase className="h-4 w-4 text-amber-400" />
                  <span>Select This Session</span>
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Google Storage Client Intake + WhatsApp Community Join */}
      <section id="book" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ConsultationIntakeForm
              prefill={prefill}
              storageStatusLabel={storageStatus}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* Dedicated WhatsApp Community & Instant Connect Card */}
            <div className="rounded-[2rem] border border-emerald-900/15 bg-[#163326] p-6 text-stone-100 shadow-xl shadow-emerald-950/15 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-200">
                <Users className="h-3.5 w-3.5" />
                <span>WhatsApp Clarity Circle</span>
              </div>

              <h3 className="font-serif mt-4 text-2xl font-bold text-white sm:text-3xl">
                Not Ready to Book Yet? Join Our WhatsApp Circle.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/85">
                Designed for busy corporate employees and young professionals. Get one calm Monday briefing every week:
              </p>

              <ul className="mt-4 space-y-2.5 text-xs text-emerald-50/90 sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Weekly planetary energy snapshot translated into focus & negotiation windows
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    1 practical 5-minute WFH Vastu or cognitive habit micro-experiment
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    Direct reply access to ask quick pre-consultation questions
                  </span>
                </li>
              </ul>

              <div className="mt-5 space-y-3">
                <input
                  type="text"
                  value={circleName}
                  onChange={(e) => setCircleName(e.target.value)}
                  placeholder="Your first name (optional)"
                  className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/60 outline-none focus:border-amber-400"
                />

                <button
                  type="button"
                  disabled={circleJoining}
                  onClick={() => void handleJoinWhatsappCircle("circle_card")}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-stone-950 transition hover:bg-amber-400 disabled:opacity-60"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>
                    {circleJoining
                      ? "Opening WhatsApp..."
                      : "Join WhatsApp Clarity Circle"}
                  </span>
                </button>

                {circleJoinedMsg && (
                  <p className="rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-emerald-200">
                    {circleJoinedMsg}
                  </p>
                )}
              </div>
            </div>

            {/* Google Storage Privacy & Data Architecture Card */}
            <div className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-lg shadow-stone-900/5">
              <div className="flex items-center gap-2.5 text-xs font-bold tracking-wider text-amber-800 uppercase">
                <Lock className="h-4 w-4" />
                <span>How Your Data Is Protected</span>
              </div>
              <h4 className="mt-2 text-lg font-bold text-stone-900">
                Google Cloud Storage Client Vault
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                Every birth-chart JSON, Kundali PDF, and floor-plan image uploaded here is stored in an isolated client folder inside Google Cloud Storage (`clients/&lt;refId&gt;/`), and every client’s details are automatically captured as a structured row in Dr. Nancy’s consultation sheet.
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 rounded-xl bg-[#FAF6F0] px-3.5 py-2.5 text-xs font-semibold text-stone-700">
                  <Database className="h-4 w-4 text-emerald-700" />
                  <span>
                    {storageStatus?.configured
                      ? `Live GCS Bucket Connected: ${storageStatus.bucketName}`
                      : "Local GCS-Ready Vault Active (Plug GCS_BUCKET_NAME in .env.local for live cloud)"}
                  </span>
                </div>
                <a
                  href="/api/consultations/export"
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  <span>Download Captured Client Sheet (.csv)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-700" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Reveal>
          <div className="mb-8 text-center">
            <span className="text-xs font-bold tracking-widest text-amber-800 uppercase">
              Honest Answers
            </span>
            <h2 className="font-serif mt-2 text-3xl font-bold text-stone-900 sm:text-4xl">
              Questions Skeptical Minds Ask First
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-stone-900 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-stone-100 px-5 pt-3 pb-4 text-sm leading-relaxed text-stone-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-stone-900">
              <Sun className="h-4 w-4 text-amber-700" />
              <span>{CONSULTATION_BRAND.brandName}</span>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              Vedic Astrology · Zero-Demolition Vastu · Modern Life-Skill Coaching · {CONSULTATION_BRAND.city}
            </p>
            {CONSULTATION_BRAND.email && (
              <a
                href={`mailto:${CONSULTATION_BRAND.email}`}
                className="mt-1 block text-xs text-stone-500 hover:text-stone-800"
              >
                {CONSULTATION_BRAND.email}
              </a>
            )}
            <SocialLinks className="mt-3" />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-600">
            <a href="#video" className="hover:text-stone-900">
              30s Explainer
            </a>
            <a href="#diagnostic" className="hover:text-stone-900">
              Clarity Quiz
            </a>
            <a href="#book" className="hover:text-stone-900">
              Book 1:1
            </a>
            <a href="/platform" className="text-stone-400 hover:text-stone-700">
              Site Builder Platform
            </a>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Concierge */}
      <button
        type="button"
        onClick={() => void handleJoinWhatsappCircle("floating_button")}
        className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#1F7A4C] px-4 py-3 text-xs font-bold text-white shadow-xl shadow-emerald-950/25 transition hover:scale-105 hover:bg-[#19643E] sm:px-5 sm:py-3.5 sm:text-sm"
        aria-label="Chat or Join on WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp Clarity</span>
      </button>
    </div>
  );
}
