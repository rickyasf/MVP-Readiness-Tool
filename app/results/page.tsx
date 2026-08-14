"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import properties from "@/data/properties.json";
import { calculateReadiness } from "@/lib/calculateReadiness";
import { useProfile } from "@/lib/profile-context";
import type { DimensionResult, Property } from "@/lib/types";

const statusStyles: Record<DimensionResult["status"], { dot: string }> = {
  Green: { dot: "bg-sage" },
  Amber: { dot: "bg-amber" },
  Red: { dot: "bg-rust" },
};

function formatAED(value: number) {
  return Number.isFinite(value) ? `AED ${Math.round(value).toLocaleString("en-US")}` : "—";
}

function renderDimensionNote(note: string) {
  return note.split(/(AED [\d,]+|\b\d+(?:\.\d+)?%)/g).map((part, index) =>
    /^(AED [\d,]+|\d+(?:\.\d+)?%)$/.test(part) ? (
      <span key={`${part}-${index}`} className="font-mono">{part}</span>
    ) : (
      part
    ),
  );
}

function matchingProperties(profile: Parameters<typeof calculateReadiness>[0]) {
  const target = profile.targetPropertyPrice;
  const inWindow = (properties as Property[]).filter(
    (property) => property.price >= target * 0.85 && property.price <= target * 1.15,
  );
  const candidates = inWindow.length >= 5 ? inWindow : (properties as Property[]);
  const location = profile.preferredLocation.toLowerCase();
  const scored = candidates
    .map((property) => {
      const area = property.area.toLowerCase();
      const locationMatch = area.includes(location) || location.includes(area);
      const typeMatch = property.type === profile.preferredPropertyType;
      return {
        property,
        score: (locationMatch ? 2 : 0) + (typeMatch ? 1 : 0),
        distance: Math.abs(property.price - target),
        inWindow: property.price >= target * 0.85 && property.price <= target * 1.15,
      };
    })
    .sort((left, right) =>
      Number(right.inWindow) - Number(left.inWindow) ||
      right.score - left.score ||
      left.distance - right.distance,
    );

  return scored.slice(0, 5).map(({ property }) => property);
}

function bandHeadline(band: ReturnType<typeof calculateReadiness>["band"]) {
  if (band === "Ready Now") return "You're ready to take the next step.";
  if (band === "Almost There") return "You're almost there — a few gaps to close before you're ready to buy.";
  return "You're building the foundations for home ownership.";
}

function nextStepCopy(band: ReturnType<typeof calculateReadiness>["band"]) {
  if (band === "Ready Now") {
    return {
      title: "Your numbers are in a strong position.",
      detail: "Your numbers look ready for a conversation with a bank.",
      action: "Get pre-approved today",
      className: "border border-brass bg-brass text-white",
      detailClassName: "text-white/80",
      buttonClassName: "bg-white text-ink hover:bg-paper",
    };
  }
  if (band === "Almost There") {
    return {
      title: "A little more planning will put you within reach.",
      detail: "A specialist can help you close the remaining gap with a plan that fits your situation.",
      action: "Schedule a call with a specialist",
      className: "border border-brass bg-white text-ink",
      detailClassName: "text-ink/70",
      buttonClassName: "border border-brass text-ink hover:bg-paper",
    };
  }
  return {
    title: "The next step is building your upfront cash.",
    detail: "A steady monthly plan can help you build the cash you need.",
    action: "Start a savings plan",
    className: "border border-brass bg-white text-ink",
    detailClassName: "text-ink/70",
    buttonClassName: "border border-brass text-ink hover:bg-paper",
  };
}

export default function ResultsPage() {
  const router = useRouter();
  const { profile } = useProfile();

  useEffect(() => {
    if (profile === null) router.replace("/");
  }, [profile, router]);

  const result = profile ? calculateReadiness(profile) : null;
  const matchedProperties = useMemo(
    () => (profile ? matchingProperties(profile) : []),
    [profile],
  );

  if (!profile || !result) return null;

  const nextStep = nextStepCopy(result.band);
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-10 sm:py-14">
      <header className="flex items-center justify-between">
        <Link href="/" className="text-sm text-ink/60 transition hover:text-brass">
          ← Home
        </Link>
        <span className="text-sm font-medium tracking-wide text-ink/60">Homeownership readiness</span>
      </header>

      <section id="readiness" className="pt-14">
        <p className="text-sm font-medium text-brass">Your readiness</p>
        <div className="mt-5 rounded-card border border-stone bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-ink/60">Your current position</p>
              <p className="mt-2 font-display text-6xl leading-none text-ink">
                <span className="font-display">{result.score}%</span>
              </p>
            </div>
            <p className="pb-1 text-right font-display text-xl text-ink/80">{result.band}</p>
          </div>
          <div className="mt-8">
            <div className="relative flex h-5 overflow-visible rounded-full">
              <div className="h-full w-[40%] rounded-l-full border-r-2 border-paper bg-rust" />
              <div className="h-full w-[35%] border-r-2 border-paper bg-amber" />
              <div className="h-full w-[25%] rounded-r-full bg-sage" />
              <div
                className="absolute -top-1 h-7 w-1.5 -translate-x-1/2 rounded-full bg-ink shadow-sm"
                style={{ left: `${Math.min(100, Math.max(0, result.score))}%` }}
                aria-label={`Your score is ${result.score}%`}
              />
            </div>
            <div className="mt-3 grid grid-cols-[40fr_35fr_25fr] gap-1 text-xs text-ink/60">
              <span className="font-mono">0–39</span>
              <span className="font-mono text-center">40–74</span>
              <span className="font-mono text-right">75–100</span>
            </div>
            <div className="mt-1 grid grid-cols-[40fr_35fr_25fr] gap-1 text-xs text-ink/60">
              <span>Just getting started</span>
              <span className="text-center">Almost there</span>
              <span className="text-right">Ready now</span>
            </div>
          </div>
          <h1 className="mt-9 font-display text-3xl leading-tight text-ink">
            {bandHeadline(result.band)}
          </h1>
          <div className="mt-8 divide-y divide-stone border-y border-stone">
            {result.dimensions.map((dimension) => {
              const style = statusStyles[dimension.status];
              return (
                <div key={dimension.label} className="flex gap-3 py-4">
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                      role="img"
                      aria-label={`${dimension.label}: ${dimension.status}`}
                    />
                    <div>
                      <p className="text-sm font-medium">
                        {dimension.label}
                      </p>
                    <p className="mt-1 text-sm leading-6 text-ink/65">{renderDimensionNote(dimension.note)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="path" className="pt-16">
        <p className="text-sm font-medium text-brass">Your path to ownership</p>
        <h2 className="mt-3 font-display text-3xl text-ink">The numbers behind your plan</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ["Target property price", formatAED(profile.targetPropertyPrice)],
            ["Cash needed upfront", formatAED(result.requiredCash)],
            ["Your current savings", formatAED(result.currentCash)],
            ["Cash still to build", formatAED(result.cashGap)],
            ["What you would need to save each month", formatAED(result.recommendedMonthlySavings)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-card border border-stone bg-white p-5">
              <p className="text-sm text-ink/60">{label}</p>
              <p className="mt-2 font-mono text-xl text-ink">{value}</p>
            </div>
          ))}
          <div className="rounded-card border border-stone bg-white p-5">
            <p className="text-sm text-ink/60">Estimated time to be ready</p>
            <p className="mt-2 font-mono text-xl text-ink">
              {result.estimatedReadinessMonths === 0
                ? "You're already there"
                : Number.isFinite(result.estimatedReadinessMonths)
                  ? `${result.estimatedReadinessMonths.toFixed(1)} months`
                  : "No set timeline"}
            </p>
            <p className="mt-1 text-sm text-ink/60">
              {result.estimatedReadinessMonths === 0
                ? "You're already there."
                : !Number.isFinite(result.estimatedReadinessMonths)
                  ? "At your current savings capacity, there is no set timeline yet."
                  : "This estimate uses your current monthly savings capacity."}
            </p>
          </div>
        </div>
        <p className="mt-5 text-xs leading-5 text-ink/50">
          Illustrative assumptions: <span className="font-mono">7%</span> upfront fees and a <span className="font-mono">5%</span> home loan over <span className="font-mono">25 years</span>. These assumptions are fixed for this estimate.
        </p>
      </section>

      <section id="properties" className="pt-16">
        <p className="text-sm font-medium text-brass">Properties for you</p>
        <h2 className="mt-3 font-display text-3xl text-ink">5 properties that fit your budget.</h2>
        <div className="mt-6 space-y-3">
          {matchedProperties.map((property) => (
            <article key={property.id} className="rounded-card border border-stone bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-medium text-ink">{property.name}</h3>
                  <p className="mt-1 text-sm text-ink/60">{property.area}</p>
                </div>
                <p className="font-mono text-lg text-ink">{formatAED(property.price)}</p>
              </div>
              <div className="mt-4 flex gap-4 text-sm text-ink/60">
                {property.type !== "Studio" && (
                  <span>
                    <span className="font-mono text-ink">{property.bedrooms}</span> {property.bedrooms === 1 ? "bedroom" : "bedrooms"}
                  </span>
                )}
                <span>{property.type}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="next-step" className="pb-12 pt-16">
        <p className="text-sm font-medium text-brass">Your next step</p>
        <div className={`mt-5 rounded-card p-6 shadow-sm sm:p-8 ${nextStep.className}`}>
          <h2 className="font-display text-3xl">{nextStep.title}</h2>
          <p className={`mt-3 max-w-xl leading-7 ${nextStep.detailClassName}`}>
            {result.band === "Just Getting Started" ? (
              <>
                Saving <span className="font-mono">{formatAED(result.recommendedMonthlySavings)}</span> each month will move you closer. You can take this one step at a time.
              </>
            ) : nextStep.detail}
          </p>
          <button type="button" className={`mt-7 rounded-card px-5 py-3 font-medium transition ${nextStep.buttonClassName}`}>
            {nextStep.action}
          </button>
        </div>
        <p className="mt-6 text-center text-xs leading-5 text-ink/50">
          This is an estimate. Final eligibility is determined by your bank.
        </p>
      </section>
    </main>
  );
}
