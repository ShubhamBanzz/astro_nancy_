"use client";

import { useState } from "react";
import {
  ArrowRight,
  Brain,
  Briefcase,
  CheckCircle2,
  Compass,
  Flame,
  Sparkles,
} from "lucide-react";
import type {
  AudienceTrack,
  ChallengeFocus,
  SessionType,
} from "@/types/consultation";

export interface DiagnosticPrescription {
  audienceTrack: AudienceTrack;
  challengeFocus: ChallengeFocus;
  sessionType: SessionType;
  summary: string;
  vedicLens: string;
  vastuAction: string;
  lifeSkillTool: string;
}

const TRACK_OPTIONS: {
  id: AudienceTrack;
  label: string;
  sub: string;
}[] = [
  {
    id: "corporate_professional",
    label: "Corporate Employee / Lead",
    sub: "Navigations around appraisals, leadership, burnout & switches",
  },
  {
    id: "young_youth",
    label: "Young Professional (21–29)",
    sub: "Early-career clarity, city moves, focus & relationships",
  },
  {
    id: "founder_creator",
    label: "Founder / Independent Builder",
    sub: "Launch timing, co-founder alignment & cashflow resilience",
  },
  {
    id: "student_transition",
    label: "Exam / Career Pivot",
    sub: "Higher studies, domain change & decision anxiety",
  },
];

const CHALLENGE_OPTIONS: {
  id: ChallengeFocus;
  label: string;
  hint: string;
}[] = [
  {
    id: "career_plateau",
    label: "Stuck in a career plateau despite hard work",
    hint: "Appraisal stagnation, visibility gap, or unclear growth path",
  },
  {
    id: "burnout_focus",
    label: "Burnout, overthinking & scattered focus",
    hint: "High screen hours, poor sleep recovery, mental fatigue",
  },
  {
    id: "switch_startup",
    label: "Big job switch, abroad move, or startup timing",
    hint: "High-stakes risk window — need confidence before jumping",
  },
  {
    id: "wfh_vastu",
    label: "WFH / rented flat feels draining or restless",
    hint: "Want calm focus and energy flow without breaking walls",
  },
  {
    id: "relationship_clarity",
    label: "Relationship alignment & emotional boundaries",
    hint: "Compatibility, communication friction, or family expectations",
  },
];

function computePrescription(
  track: AudienceTrack,
  challenge: ChallengeFocus
): DiagnosticPrescription {
  const map: Record<
    ChallengeFocus,
    Omit<DiagnosticPrescription, "audienceTrack" | "challengeFocus" | "summary">
  > = {
    career_plateau: {
      sessionType: "kundali_career_strategy",
      vedicLens:
        "Audit your 10th-house transit, Saturn discipline cycles & upcoming Antardasha shifts to pinpoint exact 90-day leverage windows.",
      vastuAction:
        "Clear clutter in the North zone of your desk/room and keep your laptop facing North or East during deep-work blocks.",
      lifeSkillTool:
        "Strategic Visibility Matrix + Stakeholder Framing Script so your real output translates into promotion momentum.",
    },
    burnout_focus: {
      sessionType: "life_skill_360_reset",
      vedicLens:
        "Examine Moon & Mercury stress aspects (over-analysis loops) and Rahu-driven restlessness to separate real urgency from noise.",
      vastuAction:
        "Shift warm evening lighting to South-East/West, keep electronics 4 ft from your pillow, and declutter under-bed storage.",
      lifeSkillTool:
        "90-Minute Ultradian Focus Blocks + Psychological Shutdown Ritual to reclaim calm after 7 PM.",
    },
    switch_startup: {
      sessionType: "kundali_career_strategy",
      vedicLens:
        "Map 11th/9th-house opportunity windows and Jupiter-Mercury transits so you time resignations, offers, or launches cleanly.",
      vastuAction:
        "Activate the West-North-West & North-East corners of your study table with open space and natural morning light.",
      lifeSkillTool:
        "Asymmetric Risk Ledger (runway + skill-moat audit) to replace gut panic with grounded decision criteria.",
    },
    wfh_vastu: {
      sessionType: "wfh_vastu_audit",
      vedicLens:
        "Cross-check your birth chart's dominant elemental balance (Fire/Air/Earth/Water) with your current apartment's directional grid.",
      vastuAction:
        "Zero-demolition layout tweak: optimize desk angle, mirror placement, and indoor greens using your phone floor-plan photo.",
      lifeSkillTool:
        "Environmental Cue Architecture — separating work-stress zones from rest zones inside a 1BHK or shared flat.",
    },
    relationship_clarity: {
      sessionType: "life_skill_360_reset",
      vedicLens:
        "Go beyond superficial Gun-Milan: analyze Venus/7th-house emotional needs, conflict styles, and long-term timing sync.",
      vastuAction:
        "Balance South-West bedroom grounding (warm earthy tones, balanced bedside symmetry) for emotional steadiness.",
      lifeSkillTool:
        "Non-Defensive Boundary Conversations & Shared Values Alignment Worksheet for modern couples & families.",
    },
  };

  const base = map[challenge];
  const summary = `Track: ${track.replace(/_/g, " ")} | Focus: ${challenge.replace(
    /_/g,
    " "
  )} | Recommended: ${base.sessionType.replace(/_/g, " ")}`;

  return {
    audienceTrack: track,
    challengeFocus: challenge,
    summary,
    ...base,
  };
}

export function ClarityDiagnostic({
  onApplyToForm,
}: {
  onApplyToForm: (prescription: DiagnosticPrescription) => void;
}) {
  const [track, setTrack] = useState<AudienceTrack>("corporate_professional");
  const [challenge, setChallenge] = useState<ChallengeFocus>("career_plateau");

  const prescription = computePrescription(track, challenge);

  return (
    <div className="rounded-[2rem] border border-stone-200/90 bg-white p-6 shadow-xl shadow-stone-900/5 sm:p-8 lg:p-10">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Interactive Selector */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              2-Step Instant Clarity Preview
            </span>
            <h3 className="font-serif mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
              Test the Kundali × Life-Skill Approach Right Now
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Pick your current stage and loudest friction point to preview how we pair Vedic diagnostics with practical corporate & youth life skills.
            </p>
          </div>

          {/* Step 1: Audience Track */}
          <div>
            <label className="text-xs font-bold tracking-wider text-stone-500 uppercase">
              1. Where are you right now?
            </label>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {TRACK_OPTIONS.map((opt) => {
                const active = track === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrack(opt.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-amber-600 bg-amber-50/80 ring-2 ring-amber-500/20"
                        : "border-stone-200 bg-stone-50/50 hover:border-stone-300 hover:bg-white"
                    }`}
                  >
                    <div className="text-sm font-bold text-stone-900">
                      {opt.label}
                    </div>
                    <div className="mt-1 text-xs leading-snug text-stone-500">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Challenge Focus */}
          <div>
            <label className="text-xs font-bold tracking-wider text-stone-500 uppercase">
              2. What feels most stuck or noisy?
            </label>
            <div className="mt-2.5 space-y-2">
              {CHALLENGE_OPTIONS.map((opt) => {
                const active = challenge === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChallenge(opt.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-emerald-700 bg-emerald-50/70 ring-2 ring-emerald-600/15"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? "text-emerald-700" : "text-stone-300"
                      }`}
                    />
                    <div>
                      <div className="text-sm font-semibold text-stone-900">
                        {opt.label}
                      </div>
                      <div className="text-xs text-stone-500">{opt.hint}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Personalized Hybrid Prescription */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-[#FAF6F0] p-6 sm:p-7 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-amber-800 uppercase">
                Your Hybrid Solution Preview
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600 shadow-xs">
                Zero Superstition
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-stone-200/70 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase">
                  <Flame className="h-4 w-4" />
                  1. Kundali Timing Lens
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {prescription.vedicLens}
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200/70 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase">
                  <Compass className="h-4 w-4" />
                  2. Renter-Friendly Vastu Adjustment
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {prescription.vastuAction}
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200/70 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-stone-800 uppercase">
                  <Brain className="h-4 w-4 text-orange-700" />
                  3. Modern Life-Skill Framework
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {prescription.lifeSkillTool}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-amber-900/10 pt-5">
            <button
              type="button"
              onClick={() => onApplyToForm(prescription)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-stone-900/15 transition hover:bg-stone-800"
            >
              <Briefcase className="h-4 w-4 text-amber-400" />
              <span>Pre-Fill Consultation Form With This Focus</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-2.5 text-center text-xs text-stone-500">
              Your profile & optional chart/floor-plan are saved privately in Google Storage before WhatsApp onboarding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
