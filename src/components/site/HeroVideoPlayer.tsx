"use client";

import { useEffect, useRef, useState } from "react";
import {
  Film,
  MessageCircle,
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { UiLanguage } from "@/types/models";
import { pickLocalized } from "./SectionLibrary";

export interface VideoScene {
  id: string;
  startSec: number;
  endSec: number;
  imageUrl?: string | null;
  badge: unknown;
  caption: unknown;
  subcaption: unknown;
}

interface HeroVideoPlayerProps {
  title: string;
  subtitle: string;
  durationSeconds?: number;
  videoUrl?: string | null;
  scenes: VideoScene[];
  whatsappHref: string;
  accentColor: string;
  primaryColor: string;
  lang: UiLanguage;
  dark?: boolean;
}

export function HeroVideoPlayer({
  title,
  subtitle,
  durationSeconds = 30,
  videoUrl,
  scenes,
  whatsappHref,
  accentColor,
  primaryColor,
  lang,
  dark = false,
}: HeroVideoPlayerProps) {
  const [playing, setPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [narrating, setNarrating] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.22;
    if (musicOn && playing) {
      void audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [musicOn, playing]);

  const totalSec = Math.max(durationSeconds, 30);
  const safeScenes = scenes.length > 0 ? scenes : [];
  const sceneIndex = Math.min(
    safeScenes.length - 1,
    Math.max(
      0,
      safeScenes.findIndex(
        (s) => elapsedSec >= s.startSec && elapsedSec < s.endSec
      )
    )
  );
  const activeScene = safeScenes[sceneIndex] || safeScenes[0];

  useEffect(() => {
    if (!playing || videoUrl || safeScenes.length === 0) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.2;
        return next >= totalSec ? 0 : next;
      });
    }, 200);
    return () => clearInterval(timer);
  }, [playing, totalSec, videoUrl, safeScenes.length]);

  // Optional user-triggered voiceover narration via browser SpeechSynthesis
  useEffect(() => {
    if (!narrating || !activeScene || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    const text = `${pickLocalized(activeScene.caption, lang)}. ${pickLocalized(
      activeScene.subcaption,
      lang
    )}`;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === "hi" ? "hi-IN" : "en-IN";
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis availability errors
    }
    return () => {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    };
  }, [narrating, sceneIndex, lang, activeScene]);

  const pct = Math.min(100, Math.round((elapsedSec / totalSec) * 100));
  const formattedSec = String(Math.floor(elapsedSec)).padStart(2, "0");

  return (
    <section
      id="welcome-video"
      className={`py-10 sm:py-14 ${
        dark ? "bg-slate-950 text-white" : "bg-white/70 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span
              style={{ color: accentColor }}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
            >
              <Film className="h-3.5 w-3.5" />
              {lang === "hi" ? "30-सेकंड परिचय वीडियो" : "30-Second Welcome & Product Reel"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {title}
            </h2>
            {subtitle && (
              <p
                className={`mt-1 text-xs sm:text-sm ${
                  dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold ${
              dark
                ? "border border-white/15 bg-white/10 text-amber-300"
                : "border border-slate-200 bg-slate-100 text-slate-800"
            }`}
          >
            0:{formattedSec} / 0:{totalSec}
          </span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950 text-white shadow-2xl">
          <audio ref={audioRef} src="/audio/dhanvera-theme.wav" loop preload="none" />
          {videoUrl ? (
            <div className="relative aspect-video w-full bg-black">
              <video
                src={videoUrl}
                controls
                playsInline
                loop
                muted
                className="h-full w-full object-cover"
              />
            </div>
          ) : activeScene ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-video">
              {/* Scene Photo with smooth Ken Burns zoom-pan */}
              {activeScene.imageUrl && (
                <img
                  key={activeScene.id}
                  src={activeScene.imageUrl}
                  alt={pickLocalized(activeScene.caption, lang)}
                  className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
                    playing ? "scale-110" : "scale-100"
                  }`}
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/30" />

              {/* Top Overlay Controls */}
              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                <span
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-md"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                  {pickLocalized(activeScene.badge, lang)}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMusicOn((m) => !m)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                      musicOn
                        ? "border-amber-400/50 bg-amber-500/25 text-amber-200"
                        : "border-white/25 bg-black/55 text-white hover:bg-black/75"
                    }`}
                    aria-label={musicOn ? "Mute music" : "Play background music"}
                  >
                    <Music className={`h-3.5 w-3.5 ${musicOn ? "animate-pulse text-amber-300" : ""}`} />
                    <span className="hidden sm:inline">
                      {musicOn
                        ? lang === "hi"
                          ? "संगीत चालू"
                          : "Music On"
                        : lang === "hi"
                          ? "संगीत ♪"
                          : "Music ♪"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNarrating((n) => !n)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-black/75"
                    aria-label={narrating ? "Mute narration" : "Listen narration"}
                  >
                    {narrating ? (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {lang === "hi" ? "आवाज़ सुनें" : "Voice"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md hover:bg-black/75"
                    aria-label={playing ? "Pause video" : "Play video"}
                  >
                    {playing ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current" />
                    )}
                  </button>
                </div>
              </div>

              {/* Lower-Third Caption & CTA */}
              <div className="absolute inset-x-4 bottom-4 flex flex-col gap-3 sm:inset-x-6 sm:bottom-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-xl space-y-1">
                  <h3 className="text-lg font-extrabold leading-snug text-white sm:text-2xl">
                    {pickLocalized(activeScene.caption, lang)}
                  </h3>
                  <p className="line-clamp-2 text-xs text-slate-200 sm:text-sm">
                    {pickLocalized(activeScene.subcaption, lang)}
                  </p>
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:scale-[1.03]"
                >
                  <MessageCircle className="h-4 w-4 fill-current" />
                  {lang === "hi" ? "WhatsApp पर रेट लें" : "Get Quote"}
                </a>
              </div>
            </div>
          ) : null}

          {/* Video Timeline & Chapter Strip */}
          {!videoUrl && safeScenes.length > 0 && (
            <div
              style={{ backgroundColor: primaryColor }}
              className="border-t border-white/10 p-3 sm:p-4"
            >
              <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  className="h-full rounded-full transition-all duration-200"
                />
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {safeScenes.map((scene, idx) => {
                  const isCurrent = idx === sceneIndex;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setElapsedSec(scene.startSec);
                        setPlaying(true);
                      }}
                      className={`truncate rounded-lg px-2 py-1.5 text-left text-[10px] font-semibold transition sm:text-xs ${
                        isCurrent
                          ? "bg-white text-slate-900 shadow-xs"
                          : "bg-white/10 text-white/75 hover:bg-white/20"
                      }`}
                    >
                      {pickLocalized(scene.badge, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
