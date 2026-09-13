"use client";

import Link from "next/link";
import { useMemo } from "react";
import properties from "@/data/properties.json";
import { PropertyArtwork } from "@/components/artwork";
import { ReadinessHero } from "@/components/confetti-hero";
import { GuardedPage, NextLink, PageFrame } from "@/components/platform";
import { calculateReadiness } from "@/lib/calculateReadiness";
import { matchingProperties } from "@/lib/property-utils";
import { useProfile } from "@/lib/profile-context";
import type { DimensionResult, Property } from "@/lib/types";

const statusStyles: Record<DimensionResult["status"], string> = {
  Green: "bg-sage",
  Amber: "bg-amber",
  Red: "bg-rust",
};

function formatAED(value: number) {
  return Number.isFinite(value)
    ? `AED ${Math.round(value).toLocaleString("en-US")}`
    : "—";
}

function renderDimensionNote(note: string) {
  return note.split(/(AED [\d,]+|\b\d+(?:\.\d+)?%)/g).map((part, index) =>
    /^(AED [\d,]+|\d+(?:\.\d+)?%)$/.test(part) ? (
      <span key={`${part}-${index}`} className="font-mono">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function bandHeadline(band: ReturnType<typeof calculateReadiness>["band"]) {
  if (band === "Ready Now") return "You're ready to take the next step.";
  if (band === "Almost There")
    return "You're almost there — a few gaps to close before you're ready to buy.";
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
      detail:
        "A specialist can help you close the remaining gap with a plan that fits your situation.",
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
  const { profile } = useProfile();
  const result = profile ? calculateReadiness(profile) : null;
  const matched = useMemo(
    () =>
      profile ? matchingProperties(properties as Property[], profile) : [],
    [profile],
  );
  const nextStep = result ? nextStepCopy(result.band) : null;

  return (
    <GuardedPage active="Readiness">
      <PageFrame>
        <div className="flex items-center justify-between">
          <Link href="/assess" className="text-sm text-ink/60 hover:text-brass">
            ← Edit assessment
          </Link>
          <span className="text-sm text-ink/50">
            {profile?.preferredLocation}
          </span>
        </div>
        {result && profile && (
          <>
            <section className="pt-10">
              <p className="text-sm font-medium text-brass">Your readiness</p>
              <div className="mt-4">
                <ReadinessHero result={result} />
              </div>
            </section>
            <section className="pt-10">
              <div className="rounded-card border border-stone bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-ink/60">Your readiness score</p>
                    <p className="mt-2 font-display text-6xl leading-none text-ink">
                      {result.score}%
                    </p>
                  </div>
                  <p className="font-display text-xl text-ink/75">
                    {result.band}
                  </p>
                </div>
                <div className="mt-8">
                  <div className="relative flex h-5 overflow-visible rounded-full">
                    <div className="h-full w-[40%] rounded-l-full border-r-2 border-paper bg-rust" />
                    <div className="h-full w-[35%] border-r-2 border-paper bg-amber" />
                    <div className="h-full w-[25%] rounded-r-full bg-sage" />
                    <div
                      className="absolute -top-1 h-7 w-1.5 -translate-x-1/2 rounded-full bg-ink shadow-sm"
                      style={{
                        left: `${Math.min(100, Math.max(0, result.score))}%`,
                      }}
                      aria-label={`Your score is ${result.score}%`}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-[40fr_35fr_25fr] text-xs text-ink/60">
                    <span className="font-mono">0–39</span>
                    <span className="text-center font-mono">40–74</span>
                    <span className="text-right font-mono">75–100</span>
                  </div>
                  <div className="mt-1 grid grid-cols-[40fr_35fr_25fr] text-xs text-ink/60">
                    <span>Just getting started</span>
                    <span className="text-center">Almost there</span>
                    <span className="text-right">Ready now</span>
                  </div>
                </div>
                <h1 className="mt-9 font-display text-3xl leading-tight">
                  {bandHeadline(result.band)}
                </h1>
                <div className="mt-8 divide-y divide-stone border-y border-stone">
                  {result.dimensions.map((dimension) => (
                    <div key={dimension.label} className="flex gap-3 py-4">
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${statusStyles[dimension.status]}`}
                        role="img"
                        aria-label={`${dimension.label}: ${dimension.status}`}
                      />
                      <div>
                        <p className="text-sm font-medium">{dimension.label}</p>
                        <p className="mt-1 text-sm leading-6 text-ink/65">
                          {renderDimensionNote(dimension.note)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            <section className="pt-14">
              <p className="text-sm font-medium text-brass">
                Your path to ownership
              </p>
              <h2 className="mt-3 font-display text-3xl">
                The numbers behind your plan
              </h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  [
                    "Target property price",
                    formatAED(profile.targetPropertyPrice),
                  ],
                  ["Cash needed upfront", formatAED(result.requiredCash)],
                  ["Your current savings", formatAED(result.currentCash)],
                  ["Cash still to build", formatAED(result.cashGap)],
                  [
                    "What you would need to save each month",
                    formatAED(result.recommendedMonthlySavings),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-card border border-stone bg-white p-5"
                  >
                    <p className="text-sm text-ink/60">{label}</p>
                    <p className="mt-2 font-mono text-xl">{value}</p>
                  </div>
                ))}
                <div className="rounded-card border border-stone bg-white p-5">
                  <p className="text-sm text-ink/60">
                    Estimated time to be ready
                  </p>
                  <p className="mt-2 font-mono text-xl">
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
                Illustrative assumptions: <span className="font-mono">7%</span>{" "}
                upfront fees and a <span className="font-mono">5%</span> home
                loan over <span className="font-mono">25 years</span>. These
                assumptions are fixed for this estimate.
              </p>
            </section>
            <section className="pt-14">
              <p className="text-sm font-medium text-brass">
                Properties for you
              </p>
              <h2 className="mt-3 font-display text-3xl">
                5 properties that fit your budget.
              </h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {matched.map((property) => (
                  <article
                    key={property.id}
                    className="overflow-hidden rounded-card border border-stone bg-white shadow-sm"
                  >
                    <div className="bg-stone/50 p-3">
                      <PropertyArtwork id={property.id} type={property.type} />
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between gap-3">
                        <h3 className="font-medium">{property.name}</h3>
                        <p className="font-mono text-sm">
                          {formatAED(property.price)}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-ink/60">
                        {property.area}
                      </p>
                      <p className="mt-3 text-sm text-ink/60">
                        {property.type === "Studio"
                          ? "Studio"
                          : `${property.bedrooms} ${property.bedrooms === 1 ? "bedroom" : "bedrooms"}`}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
              <p className="mt-5 text-sm leading-6 text-ink/60">
                You can save the homes you like and compare your shortlist in
                the{" "}
                <Link
                  href="/properties"
                  className="font-medium text-brass hover:underline"
                >
                  Properties tab
                </Link>
                .
              </p>
            </section>
            {nextStep && (
              <section id="next-step" className="pt-14">
                <p className="text-sm font-medium text-brass">Your next step</p>
                <div
                  className={`mt-5 rounded-card p-6 shadow-sm sm:p-8 ${nextStep.className}`}
                >
                  <h2 className="font-display text-3xl">{nextStep.title}</h2>
                  <p
                    className={`mt-3 max-w-xl leading-7 ${nextStep.detailClassName}`}
                  >
                    {result.band === "Just Getting Started" ? (
                      <>
                        Saving{" "}
                        <span className="font-mono">
                          {formatAED(result.recommendedMonthlySavings)}
                        </span>{" "}
                        each month will move you closer. You can take this one
                        step at a time.
                      </>
                    ) : (
                      nextStep.detail
                    )}
                  </p>
                  <Link
                    href={
                      nextStep.action === "Start a savings plan"
                        ? "/financials"
                        : "/financials#specialist"
                    }
                    className={`mt-7 inline-flex rounded-card px-5 py-3 font-medium transition ${nextStep.buttonClassName}`}
                  >
                    {nextStep.action}
                  </Link>
                </div>
              </section>
            )}
            <section className="flex flex-wrap items-center justify-between gap-5 border-t border-stone pb-8 pt-12">
              <div>
                <p className="text-sm text-ink/60">
                  See the longer story behind your monthly payment.
                </p>
                <h2 className="mt-2 font-display text-3xl">Rent or buy?</h2>
              </div>
              <NextLink href="/rent-vs-buy">Next: Rent vs Buy</NextLink>
            </section>
            <p className="pb-8 text-center text-xs leading-5 text-ink/50">
              This is an estimate. Final eligibility is determined by your bank.
            </p>
          </>
        )}
      </PageFrame>
    </GuardedPage>
  );
}
