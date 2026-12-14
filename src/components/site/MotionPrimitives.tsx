"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

/**
 * Smooth, zero-CLS scroll-reveal wrapper using IntersectionObserver.
 * Falls back cleanly to visible immediately if prefers-reduced-motion is set.
 */
export function Reveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "80px 0px -16px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-5 scale-[0.985] opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Infinite smooth marquee ticker displaying verified USPs & service regions.
 */
export function MarqueeTicker({
  items,
  accentColor,
  dark = false,
}: {
  items: string[];
  accentColor: string;
  dark?: boolean;
}) {
  if (items.length === 0) return null;
  const repeated = [...items, ...items];

  return (
    <div
      className={`relative overflow-hidden border-y py-3 ${
        dark
          ? "border-white/10 bg-slate-950 text-white/90"
          : "border-slate-200/80 bg-white text-slate-800"
      }`}
    >
      <div className="animate-marquee items-center gap-6">
        {repeated.map((text, idx) => (
          <div
            key={idx}
            className="flex shrink-0 items-center gap-3 text-xs font-bold tracking-wide sm:text-sm"
          >
            <Sparkles
              style={{ color: accentColor }}
              className="h-3.5 w-3.5 shrink-0"
            />
            <span className="whitespace-nowrap">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
