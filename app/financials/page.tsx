"use client";

import { useEffect, useMemo, useState } from "react";
import { GuardedPage, PageFrame } from "@/components/platform";
import { calculateReadiness } from "@/lib/calculateReadiness";
import { useProfile } from "@/lib/profile-context";

function formatAED(value: number) {
  return Number.isFinite(value)
    ? `AED ${Math.round(value).toLocaleString("en-US")}`
    : "—";
}

export default function FinancialsPage() {
  const { hydrated, profile, setProfile } = useProfile();
  const [targetPrice, setTargetPrice] = useState(
    profile?.targetPropertyPrice ?? 0,
  );
  const [extraDownPayment, setExtraDownPayment] = useState(0);
  const [savingsPercent, setSavingsPercent] = useState(
    Math.round((profile?.savingsCapacity ?? 0.3) * 100),
  );
  const [applied, setApplied] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [showSpecialistSummary, setShowSpecialistSummary] = useState(false);

  useEffect(() => {
    if (!hydrated || !profile || initialized) return;
    setTargetPrice(profile.targetPropertyPrice);
    setSavingsPercent(Math.round(profile.savingsCapacity * 100));
    setInitialized(true);
  }, [hydrated, initialized, profile]);

  useEffect(() => {
    if (window.location.hash !== "#specialist") return;
    setShowSpecialistSummary(true);
  }, []);

  useEffect(() => {
    if (!showSpecialistSummary || window.location.hash !== "#specialist") return;
    requestAnimationFrame(() => {
      document.getElementById("specialist-summary")?.scrollIntoView({
        block: "start",
      });
    });
  }, [showSpecialistSummary]);

  const sandbox = useMemo(
    () =>
      profile
        ? calculateReadiness({
            ...profile,
            targetPropertyPrice: targetPrice,
            currentSavings: profile.currentSavings + extraDownPayment,
            savingsCapacity: savingsPercent / 100,
          })
        : null,
    [extraDownPayment, profile, savingsPercent, targetPrice],
  );
  const savedResult = useMemo(
    () => (profile ? calculateReadiness(profile) : null),
    [profile],
  );
  const documentsReady = profile
    ? Object.values(profile.documentsReady).filter(Boolean).length
    : 0;

  return (
    <GuardedPage active="Financials">
      <PageFrame>
        <p className="text-sm font-medium text-brass">Financials</p>
        <h1 className="mt-3 font-display text-4xl">Try a different plan.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-ink/65">
          Move the assumptions around and see how your readiness changes.
          Nothing here changes your saved profile unless you apply it.
        </p>
        {profile && sandbox && (
          <>
            <section className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
              <div className="space-y-5 rounded-card border border-stone bg-white p-6 sm:p-8">
                <Slider
                  label="Target property price"
                  value={targetPrice}
                  min={400000}
                  max={4000000}
                  step={50000}
                  display={formatAED(targetPrice)}
                  onChange={setTargetPrice}
                />
                <Slider
                  label="Extra cash toward your down payment"
                  value={extraDownPayment}
                  min={0}
                  max={500000}
                  step={10000}
                  display={formatAED(extraDownPayment)}
                  onChange={setExtraDownPayment}
                />
                <Slider
                  label="Savings capacity"
                  value={savingsPercent}
                  min={0}
                  max={70}
                  step={5}
                  display={`${savingsPercent}% of income`}
                  onChange={setSavingsPercent}
                />
                <p className="border-t border-stone pt-4 text-xs leading-5 text-ink/50">
                  This sandbox models extra down-payment cash as additional
                  available cash. Nothing changes your saved profile until you
                  apply it.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setProfile({
                      ...profile,
                      targetPropertyPrice: targetPrice,
                      currentSavings: profile.currentSavings + extraDownPayment,
                      savingsCapacity: savingsPercent / 100,
                    });
                    setExtraDownPayment(0);
                    setApplied(true);
                  }}
                  className="rounded-card border border-brass px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-brass/10"
                >
                  Apply this plan to my profile
                </button>
                {applied && (
                  <p className="text-sm text-sage">
                    Applied to your saved profile for this session.
                  </p>
                )}
              </div>
              <div className="rounded-card bg-ink p-6 text-paper sm:p-8">
                <p className="text-sm uppercase tracking-[.14em] text-brass">
                  Sandbox result
                </p>
                <p className="mt-4 font-display text-6xl text-brass">
                  {sandbox.score}%
                </p>
                <p className="mt-2 font-display text-2xl">{sandbox.band}</p>
                <dl className="mt-8 space-y-4 text-sm">
                  <div className="flex justify-between gap-3 border-t border-paper/15 pt-4">
                    <dt className="text-paper/65">Monthly payment</dt>
                    <dd className="font-mono">
                      {formatAED(sandbox.projectedEMI)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-paper/65">Estimated time</dt>
                    <dd className="font-mono">
                      {sandbox.estimatedReadinessMonths === 0
                        ? "Ready now"
                        : Number.isFinite(sandbox.estimatedReadinessMonths)
                          ? `${sandbox.estimatedReadinessMonths.toFixed(1)} months`
                          : "No set timeline"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-paper/65">Cash still to build</dt>
                    <dd className="font-mono">{formatAED(sandbox.cashGap)}</dd>
                  </div>
                </dl>
              </div>
            </section>
            <section className="mt-8 rounded-card border border-stone bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl">
                Your current savings plan
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <Stat
                  label="Current capacity"
                  value={formatAED(sandbox.calculatedSavingsCapacity)}
                />
                <Stat
                  label="Recommended monthly saving"
                  value={formatAED(sandbox.recommendedMonthlySavings)}
                />
                <Stat
                  label="Upfront cash needed"
                  value={formatAED(sandbox.requiredCash)}
                />
              </div>
              <p className="mt-5 text-xs leading-5 text-ink/50">
                Illustrative assumptions: <span className="font-mono">7%</span>{" "}
                upfront fees, a <span className="font-mono">5%</span> home loan
                over <span className="font-mono">25 years</span>. Your bank will
                confirm the exact numbers.
              </p>
            </section>
            {savedResult && (
              <section
                id="specialist"
                className="mt-12 border-t border-stone pt-12"
              >
                <p className="text-sm font-medium text-brass">
                  Your full picture
                </p>
                <h2 className="mt-3 font-display text-3xl">
                  You have a clear plan from here.
                </h2>
                <p className="mt-4 max-w-2xl leading-7 text-ink/65">
                  You have now seen the full picture. Every section stays open
                  in the navigation above whenever you want to revisit it.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setShowSpecialistSummary((current) => !current)
                  }
                  aria-expanded={showSpecialistSummary}
                  className="mt-6 rounded-card bg-brass px-5 py-3 font-medium text-white transition hover:bg-brass/90"
                >
                  Talk to a specialist
                </button>
                {showSpecialistSummary && (
                  <div
                    id="specialist-summary"
                    className="mt-6 rounded-card border border-stone bg-white p-6 sm:p-8"
                  >
                    <h3 className="font-display text-2xl">
                      Your summary for the call
                    </h3>
                    <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                      <SummaryItem
                        label="Target property price"
                        value={formatAED(profile.targetPropertyPrice)}
                      />
                      <SummaryItem
                        label="Upfront cash needed"
                        value={formatAED(savedResult.requiredCash)}
                      />
                      <SummaryItem
                        label="Cash still to build"
                        value={formatAED(savedResult.cashGap)}
                      />
                      <SummaryItem
                        label="Recommended monthly saving"
                        value={formatAED(savedResult.recommendedMonthlySavings)}
                      />
                      <SummaryItem
                        label="Estimated time to be ready"
                        value={
                          savedResult.estimatedReadinessMonths === 0
                            ? "Ready now"
                            : Number.isFinite(
                                  savedResult.estimatedReadinessMonths,
                                )
                              ? `${savedResult.estimatedReadinessMonths.toFixed(1)} months`
                              : "No set timeline"
                        }
                      />
                      <SummaryItem
                        label="Document vault"
                        value={`${documentsReady} of 4 ready`}
                      />
                    </dl>
                    <p className="mt-6 text-sm leading-6 text-ink/65">
                      Bring this summary to your bank or mortgage advisor.
                    </p>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </PageFrame>
    </GuardedPage>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className="font-mono text-ink/65">{display}</span>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 w-full accent-brass"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card bg-paper p-4">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-2 font-mono text-lg">{value}</p>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card bg-paper p-4">
      <dt className="text-sm text-ink/60">{label}</dt>
      <dd className="mt-2 font-mono text-lg">{value}</dd>
    </div>
  );
}
