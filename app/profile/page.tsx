"use client";

import Link from "next/link";
import { useMemo } from "react";
import { NextLink, PageFrame, PlatformShell } from "@/components/platform";
import { calculateReadiness } from "@/lib/calculateReadiness";
import { useProfile } from "@/lib/profile-context";
import type { UserProfile } from "@/lib/types";

const DOCUMENTS = [
  ["emiratesIdOrVisa", "Emirates ID or visa"],
  ["salaryCertificateOrTradeLicense", "Salary certificate or trade licence"],
  ["bankStatements", "Recent bank statements"],
  ["proofOfFundsSource", "Proof of funds source"],
] as const;

export default function ProfilePage() {
  const { profile, setProfile } = useProfile();
  const result = useMemo(
    () => (profile ? calculateReadiness(profile) : null),
    [profile],
  );
  const readyCount = profile
    ? Object.values(profile.documentsReady).filter(Boolean).length
    : 0;

  function toggleDocument(key: keyof UserProfile["documentsReady"]) {
    if (!profile) return;
    setProfile({
      ...profile,
      documentsReady: {
        ...profile.documentsReady,
        [key]: !profile.documentsReady[key],
      },
    });
  }

  return (
    <PlatformShell active="Profile">
      <PageFrame>
        <p className="text-sm font-medium text-brass">Your profile</p>
        <h1 className="mt-3 font-display text-4xl">
          The details behind your plan.
        </h1>
        {!profile ? (
          <section className="mt-8 rounded-card border border-stone bg-white p-6 sm:p-8">
            <p className="leading-7 text-ink/70">
              Start with a short assessment to create your profile and unlock
              your readiness path.
            </p>
            <div className="mt-6">
              <NextLink href="/assess">Start your assessment</NextLink>
            </div>
          </section>
        ) : (
          <>
            <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                [
                  "Monthly income",
                  `AED ${profile.monthlyIncome.toLocaleString("en-US")}`,
                ],
                [
                  "Current rent",
                  `AED ${profile.monthlyRent.toLocaleString("en-US")}`,
                ],
                [
                  "Target property",
                  `AED ${profile.targetPropertyPrice.toLocaleString("en-US")}`,
                ],
                ["Location", profile.preferredLocation],
                [
                  "Property type",
                  profile.preferredPropertyType === "Studio"
                    ? "Studio"
                    : profile.preferredPropertyType,
                ],
                [
                  "Savings capacity",
                  `${Math.round(profile.savingsCapacity * 100)}%`,
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-card border border-stone bg-white p-5"
                >
                  <p className="text-sm text-ink/60">{label}</p>
                  <p className="mt-2 font-mono text-lg">{value}</p>
                </div>
              ))}
            </section>
            <div className="mt-5">
              <Link
                href="/assess"
                className="text-sm font-medium text-brass hover:text-ink"
              >
                Edit your assessment →
              </Link>
            </div>
            <section className="mt-12 rounded-card border border-stone bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-brass">
                    Document vault
                  </p>
                  <h2 className="mt-2 font-display text-3xl">
                    Ready when the bank asks.
                  </h2>
                </div>
                <p className="font-mono text-sm">{readyCount}/4 ready</p>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-stone">
                <div
                  className="h-full bg-sage transition-all"
                  style={{ width: `${readyCount * 25}%` }}
                />
              </div>
              <div className="mt-5 divide-y divide-stone">
                {DOCUMENTS.map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-3 py-4 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={profile.documentsReady[key]}
                      onChange={() => toggleDocument(key)}
                      className="h-4 w-4 accent-sage"
                    />
                    <span>{label}</span>
                    <span className="ml-auto font-mono text-xs text-ink/45">
                      {profile.documentsReady[key] ? "Ready" : "To do"}
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs leading-5 text-ink/50">
                Your document progress feeds the documentation dimension and is
                saved in this session.
              </p>
            </section>
            <section className="mt-12 rounded-card border border-stone bg-white p-6 sm:p-8">
              <p className="text-sm font-medium text-brass">Milestones</p>
              <h2 className="mt-2 font-display text-3xl">
                A calmer path to purchase.
              </h2>
              <div className="mt-6 border-l-2 border-stone pl-5">
                <Milestone
                  label="Today"
                  detail="Your readiness profile is set."
                />
                <Milestone
                  label={
                    result?.estimatedReadinessMonths === 0
                      ? "Now"
                      : result &&
                          Number.isFinite(result.estimatedReadinessMonths)
                        ? `In ${result.estimatedReadinessMonths.toFixed(1)} months`
                        : "When your savings capacity grows"
                  }
                  detail="Build the upfront cash target."
                />
                <Milestone
                  label="After that"
                  detail="Speak with a bank and shortlist your home."
                />
              </div>
            </section>
            <div className="mt-12 flex justify-end border-t border-stone pt-6">
              <NextLink href="/assess">Next: Assessment</NextLink>
            </div>
          </>
        )}
      </PageFrame>
    </PlatformShell>
  );
}

function Milestone({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="relative mb-7 last:mb-0">
      <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-paper bg-brass ring-1 ring-brass" />
      <p className="font-mono text-sm text-brass">{label}</p>
      <p className="mt-1 text-sm text-ink/65">{detail}</p>
    </div>
  );
}
