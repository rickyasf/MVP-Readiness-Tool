"use client";

import confetti from "canvas-confetti";
import { useEffect, useRef } from "react";
import type { ReadinessResult } from "@/lib/types";

const CONFETTI_KEY = "homeownership-readiness-confetti";

export function ReadinessHero({ result }: { result: ReadinessResult }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (
      reduced ||
      !panelRef.current ||
      !Number.isFinite(result.estimatedReadinessMonths)
    )
      return;
    const signature = `${result.score}-${result.band}-${result.estimatedReadinessMonths}`;
    const seen = window.sessionStorage.getItem(CONFETTI_KEY);
    if (seen === signature) return;
    window.sessionStorage.setItem(CONFETTI_KEY, signature);
    const timer = window.setTimeout(() => {
      void confetti({
        particleCount: result.band === "Ready Now" ? 130 : 70,
        spread: result.band === "Ready Now" ? 90 : 65,
        startVelocity: result.band === "Ready Now" ? 35 : 25,
        origin: { y: 0.35 },
        colors: ["#AD8A4E", "#3F6B57", "#E8E3D9"],
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [result]);

  const label =
    result.estimatedReadinessMonths === 0
      ? "You're ready now"
      : Number.isFinite(result.estimatedReadinessMonths)
        ? "Estimated time to be ready"
        : "No set timeline yet";
  const value =
    result.estimatedReadinessMonths === 0
      ? "Ready"
      : Number.isFinite(result.estimatedReadinessMonths)
        ? result.estimatedReadinessMonths.toFixed(1)
        : "—";

  return (
    <div
      ref={panelRef}
      className="overflow-hidden rounded-card bg-ink p-6 text-paper shadow-sm sm:p-9"
    >
      <p className="text-sm font-medium uppercase tracking-[0.16em] text-brass">
        {label}
      </p>
      <div className="mt-4 flex flex-wrap items-baseline gap-3">
        <span className="font-display text-6xl leading-none text-brass sm:text-8xl">
          {value}
        </span>
        {Number.isFinite(result.estimatedReadinessMonths) &&
          result.estimatedReadinessMonths !== 0 && (
            <span className="font-mono text-lg text-paper/80">months</span>
          )}
      </div>
      <p className="mt-5 max-w-xl leading-7 text-paper/75">
        {result.estimatedReadinessMonths === 0
          ? "Your current savings already cover the upfront cash needed for this target."
          : Number.isFinite(result.estimatedReadinessMonths)
            ? "This is the estimated time to build the remaining cash at your current savings capacity."
            : "At your current savings capacity, ownership does not yet have a set timeline. Increasing what you save each month will create one."}
      </p>
    </div>
  );
}
