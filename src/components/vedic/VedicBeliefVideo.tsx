"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

interface BeliefScene {
  id: string;
  startSec: number;
  endSec: number;
  chapter: string;
  eyebrow: string;
  headline: string;
  subline: string;
  takeaway: string;
  avatarQuote: string;
}

const SCENES: BeliefScene[] = [
  {
    id: "paradox",
    startSec: 0,
    endSec: 6,
    chapter: "01 · The Plateau",
    eyebrow: "Why Hustle Alone Stalls",
    headline:
      "11-hour workdays, endless productivity hacks — yet clarity still feels out of reach.",
    subline:
      "Corporate burnout and career friction often stem from mistimed pivots and drained focus spaces, not lack of talent.",
    takeaway: "Diagnosis before effort",
    avatarQuote: "“Let’s replace burnout guesswork with calm precision.”",
  },
  {
    id: "kundali",
    startSec: 6,
    endSec: 12,
    chapter: "02 · Kundali Telemetry",
    eyebrow: "Timing Without Fatalism",
    headline:
      "Think of Kundali as your personal decision & energy telemetry.",
    subline:
      "Dr. Nancy decodes Dasha cycles and planetary strengths to spot when to push for a role switch, negotiate, or build silently.",
    takeaway: "Zero fear · Zero gemstone upsells",
    avatarQuote: "“Your chart shows timing windows—never fixed limits.”",
  },
  {
    id: "vastu",
    startSec: 12,
    endSec: 18,
    chapter: "03 · WFH Vastu",
    eyebrow: "Spatial Cognitive Design",
    headline:
      "Realign your desk & apartment energy — without breaking a single wall.",
    subline:
      "Modern Vastu optimizes natural light, desk direction, and rest zones inside rented flats and PGs to lower stress and sharpen focus.",
    takeaway: "Renter-friendly · 15-min desk reset",
    avatarQuote: "“A calm, directional workspace lowers mental noise daily.”",
  },
  {
    id: "hybrid",
    startSec: 18,
    endSec: 24,
    chapter: "04 · Life-Skill Fusion",
    eyebrow: "Where Ancient Meets Modern",
    headline:
      "Kundali insight + Vastu flow + real-world Life Skills = sustainable momentum.",
    subline:
      "Every chart reading translates into concrete frameworks: boundary scripts, habit stacks, and 90-day career execution.",
    takeaway: "Actionable 30-day playbook",
    avatarQuote: "“Ancient timing paired with modern habit architecture.”",
  },
  {
    id: "blueprint",
    startSec: 24,
    endSec: 30,
    chapter: "05 · Your Clarity Plan",
    eyebrow: "Private · Secure · Human",
    headline:
      "Save your chart or floor plan securely and connect with Dr. Nancy on WhatsApp.",
    subline:
      "Walk away from a 1:1 clarity session with a written roadmap, timing calendar, and weekly WhatsApp accountability.",
    takeaway: "Built for corporate & young minds",
    avatarQuote: "“Ready when you are—book 1:1 or join our WhatsApp Circle.”",
  },
];

const TOTAL_SECONDS = 30;

export function VedicBeliefVideo({
  onBookClick,
  onJoinWhatsapp,
}: {
  onBookClick: () => void;
  onJoinWhatsapp: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const avatarVideoRef = useRef<HTMLVideoElement | null>(null);

  const activeIdx = Math.min(
    SCENES.length - 1,
    Math.max(
      0,
      SCENES.findIndex((s) => elapsed >= s.startSec && elapsed < s.endSec)
    )
  );
  const activeScene = SCENES[activeIdx] || SCENES[0]!;
  const sceneProgress = Math.min(
    1,
    Math.max(
      0,
      (elapsed - activeScene.startSec) /
        (activeScene.endSec - activeScene.startSec)
    )
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        return next >= TOTAL_SECONDS ? 0 : Number(next.toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const vid = avatarVideoRef.current;
    if (!vid) return;
    if (playing) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [playing]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.52;
    if (soundOn && playing) {
      void audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [soundOn, playing]);

  const progressPct = Math.min(100, (elapsed / TOTAL_SECONDS) * 100);

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-amber-900/15 bg-[#1D1916] text-stone-100 shadow-2xl shadow-amber-950/20">
      <audio
        ref={audioRef}
        src="/audio/cosmic-clarity.wav"
        loop
        preload="auto"
      />

      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-35 blur-3xl transition-all duration-1000"
        style={{
          background:
            activeIdx === 1
              ? "radial-gradient(circle, #f59e0b, transparent 70%)"
              : activeIdx === 2
              ? "radial-gradient(circle, #34d399, transparent 70%)"
              : "radial-gradient(circle, #ea580c, transparent 70%)",
        }}
      />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/25 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
          </span>
          <span className="text-[11px] font-bold tracking-wider text-amber-200 uppercase">
            30s Cosmic Explainer · Guided by Dr. Nancy Bansal
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              soundOn
                ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                : "border-white/15 bg-white/5 text-stone-200 hover:bg-white/15"
            }`}
            aria-label={
              soundOn
                ? "Mute cosmic relaxation audio"
                : "Play cosmic relaxation audio"
            }
          >
            {soundOn ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                <span>Cosmic Audio On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-stone-400" />
                <span>Tap for Cosmic Audio</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              if (audioRef.current) {
                audioRef.current.currentTime = 0;
              }
              setPlaying(true);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:bg-white/15"
            aria-label="Replay 30s explainer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-bold text-stone-950 transition hover:bg-amber-400"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Play</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="relative z-10 grid items-center gap-6 px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{activeScene.chapter}</span>
            <span className="text-amber-500/70">·</span>
            <span className="text-stone-300">{activeScene.eyebrow}</span>
          </div>

          <h3
            key={activeScene.id}
            className="font-serif text-2xl leading-snug font-semibold text-stone-50 transition-all duration-500 sm:text-3xl"
          >
            {activeScene.headline}
          </h3>

          <p className="max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
            {activeScene.subline}
          </p>

          <div className="flex items-center gap-3.5 rounded-2xl border border-amber-400/20 bg-white/5 p-3 backdrop-blur-xs">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-amber-400/60">
              <video
                ref={avatarVideoRef}
                src="/videos/dr-nancy-source.mp4"
                poster="/images/vedic/dr-nancy-real.png"
                muted
                loop
                playsInline
                autoPlay
                className="h-full w-full scale-125 object-cover object-[50%_62%]"
              />
              <span className="absolute right-1 bottom-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#1D1916]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                <span>Dr. Nancy Bansal</span>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                  Expert Host
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-stone-300">
                {activeScene.avatarQuote}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              <Compass className="h-3.5 w-3.5" />
              {activeScene.takeaway}
            </span>
            <span className="text-xs font-medium text-stone-400">
              {Math.floor(elapsed)}s / {TOTAL_SECONDS}s
            </span>
          </div>

          {activeIdx === 4 && (
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-stone-950 transition hover:bg-amber-400"
              >
                <span>Start Intake & Save to Sheet</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onJoinWhatsapp}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <span>Join WhatsApp Circle</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#14110F] p-4 shadow-inner">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(245, 158, 11, 0.35) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />

            {activeIdx === 0 && (
              <svg viewBox="0 0 320 240" className="h-full w-full">
                <text
                  x="20"
                  y="28"
                  fill="#a8a29e"
                  fontSize="11"
                  fontWeight="600"
                >
                  EFFORT VS. TIMING ALIGNMENT
                </text>
                {[0, 1, 2, 3, 4].map((i) => {
                  const h = 48 + Math.sin(elapsed * 2 + i) * 14;
                  return (
                    <g key={i}>
                      <rect
                        x={28 + i * 56}
                        y={175 - h}
                        width="32"
                        height={h}
                        rx="6"
                        fill="#44403c"
                      />
                      <rect
                        x={28 + i * 56}
                        y={175 - h}
                        width="32"
                        height="6"
                        rx="3"
                        fill="#f97316"
                      />
                    </g>
                  );
                })}
                <line
                  x1="20"
                  y1="102"
                  x2="300"
                  y2="102"
                  stroke="#fb923c"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="24" y="205" fill="#d6d3d1" fontSize="11">
                  High hours · Low resonance → Burnout loop
                </text>
              </svg>
            )}

            {activeIdx === 1 && (
              <svg viewBox="0 0 320 240" className="h-full w-full">
                <g transform={`translate(160, 108) rotate(${elapsed * 18})`}>
                  <circle
                    r="72"
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <rect
                    x="-46"
                    y="-46"
                    width="92"
                    height="92"
                    fill="none"
                    stroke="#fbbf24"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="-46"
                    y="-46"
                    width="92"
                    height="92"
                    transform="rotate(45)"
                    fill="none"
                    stroke="#ea580c"
                    strokeOpacity="0.7"
                    strokeWidth="1.5"
                  />
                  {[0, 90, 180, 270].map((deg) => (
                    <circle
                      key={deg}
                      cx={Math.cos((deg * Math.PI) / 180) * 72}
                      cy={Math.sin((deg * Math.PI) / 180) * 72}
                      r="5"
                      fill="#fbbf24"
                    />
                  ))}
                </g>
                <circle
                  cx="160"
                  cy="108"
                  r="14"
                  fill="#f59e0b"
                  fillOpacity="0.25"
                />
                <circle cx="160" cy="108" r="5" fill="#fef3c7" />
                <rect
                  x="36"
                  y="196"
                  width="248"
                  height="24"
                  rx="12"
                  fill="#292524"
                />
                <rect
                  x="40"
                  y="200"
                  width={Math.max(40, sceneProgress * 240)}
                  height="16"
                  rx="8"
                  fill="#f59e0b"
                />
                <text
                  x="160"
                  y="212"
                  textAnchor="middle"
                  fill="#1c1917"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  DASHA TIMING · PEAK LEVERAGE WINDOW
                </text>
              </svg>
            )}

            {activeIdx === 2 && (
              <svg viewBox="0 0 320 240" className="h-full w-full">
                <rect
                  x="32"
                  y="28"
                  width="256"
                  height="160"
                  rx="12"
                  fill="#1c1917"
                  stroke="#57534e"
                  strokeWidth="2"
                />
                <path
                  d="M 160 28 L 288 28 L 288 112 L 160 112 Z"
                  fill="#10b981"
                  fillOpacity={0.14 + sceneProgress * 0.14}
                />
                <text
                  x="172"
                  y="48"
                  fill="#6ee7b7"
                  fontSize="10"
                  fontWeight="700"
                >
                  NORTH-EAST · CLARITY ZONE
                </text>
                <rect
                  x="192"
                  y="68"
                  width="64"
                  height="28"
                  rx="5"
                  fill="#f59e0b"
                  fillOpacity="0.9"
                />
                <text
                  x="224"
                  y="85"
                  textAnchor="middle"
                  fill="#1c1917"
                  fontSize="9.5"
                  fontWeight="800"
                >
                  WFH DESK
                </text>
                <g
                  transform={`translate(90, 108) rotate(${
                    -35 + sceneProgress * 35
                  })`}
                >
                  <circle
                    r="30"
                    fill="#292524"
                    stroke="#34d399"
                    strokeWidth="1.5"
                  />
                  <polygon points="0,-22 6,0 0,6 -6,0" fill="#34d399" />
                  <polygon points="0,22 6,0 0,-6 -6,0" fill="#78716c" />
                </g>
                <text
                  x="32"
                  y="212"
                  fill="#a7f3d0"
                  fontSize="11"
                  fontWeight="600"
                >
                  No demolition · Directional light + clutter-free flow
                </text>
              </svg>
            )}

            {activeIdx === 3 && (
              <svg viewBox="0 0 320 240" className="h-full w-full">
                {[
                  { label: "Kundali Timing", color: "#fbbf24", y: 36 },
                  { label: "Vastu Space Flow", color: "#34d399", y: 88 },
                  { label: "Modern Life Skills", color: "#fb923c", y: 140 },
                ].map((item, idx) => (
                  <g key={item.label}>
                    <rect
                      x="26"
                      y={item.y}
                      width="132"
                      height="36"
                      rx="10"
                      fill="#292524"
                      stroke={item.color}
                      strokeOpacity="0.6"
                      strokeWidth="1.5"
                    />
                    <text
                      x="92"
                      y={item.y + 22}
                      textAnchor="middle"
                      fill="#f5f5f4"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {item.label}
                    </text>
                    <line
                      x1="158"
                      y1={item.y + 18}
                      x2="210"
                      y2="106"
                      stroke={item.color}
                      strokeWidth="2"
                      strokeDasharray={idx === 1 ? undefined : "4 3"}
                    />
                  </g>
                ))}
                <rect
                  x="208"
                  y="74"
                  width="88"
                  height="64"
                  rx="14"
                  fill="#f59e0b"
                />
                <text
                  x="252"
                  y="102"
                  textAnchor="middle"
                  fill="#1c1917"
                  fontSize="11"
                  fontWeight="800"
                >
                  CLARITY
                </text>
                <text
                  x="252"
                  y="118"
                  textAnchor="middle"
                  fill="#1c1917"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  + EXECUTION
                </text>
                <text
                  x="26"
                  y="208"
                  fill="#fde68a"
                  fontSize="11"
                  fontWeight="600"
                >
                  90-day career, habit & emotional alignment system
                </text>
              </svg>
            )}

            {activeIdx === 4 && (
              <svg viewBox="0 0 320 240" className="h-full w-full">
                {[
                  {
                    t: "1. Google Storage & Sheet Capture",
                    s: "Birth chart & intake saved privately",
                    y: 32,
                  },
                  {
                    t: "2. 1:1 Session with Dr. Nancy",
                    s: "Timing map + zero-dogma roadmap",
                    y: 92,
                  },
                  {
                    t: "3. WhatsApp Clarity Circle",
                    s: "Direct expert link & weekly prompts",
                    y: 152,
                  },
                ].map((card, i) => {
                  const active = sceneProgress * 3 >= i;
                  return (
                    <g key={card.t} opacity={active ? 1 : 0.35}>
                      <rect
                        x="26"
                        y={card.y}
                        width="268"
                        height="48"
                        rx="12"
                        fill="#292524"
                        stroke={active ? "#f59e0b" : "#44403c"}
                        strokeWidth="1.5"
                      />
                      <circle
                        cx="48"
                        cy={card.y + 24}
                        r="8"
                        fill={active ? "#10b981" : "#57534e"}
                      />
                      <text
                        x="66"
                        y={card.y + 20}
                        fill="#fafaf9"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {card.t}
                      </text>
                      <text x="66" y={card.y + 35} fill="#a8a29e" fontSize="9.5">
                        {card.s}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 bg-black/30 px-4 py-3.5 sm:px-6">
        <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-emerald-400 transition-all duration-100"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {SCENES.map((scene, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setElapsed(scene.startSec);
                  setPlaying(true);
                }}
                className={`rounded-xl px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                  isCurrent
                    ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50"
                    : "bg-white/5 text-stone-400 hover:bg-white/10 hover:text-stone-200"
                }`}
              >
                <div className="truncate">{scene.chapter}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
