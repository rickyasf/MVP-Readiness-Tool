"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SkylineArtwork } from "@/components/artwork";
import { useProfile } from "@/lib/profile-context";
import { SAMPLE_PROFILES } from "@/lib/sampleProfiles";

export default function Home() {
  const router = useRouter();
  const { loadProfile } = useProfile();
  const [selectedProfile, setSelectedProfile] = useState("");

  function handleProfileLoad(name: string) {
    if (!name || !(name in SAMPLE_PROFILES)) return;
    loadProfile(name as keyof typeof SAMPLE_PROFILES);
    router.push("/results");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-between px-6 py-10 sm:px-8 sm:py-14">
      <header className="flex items-center justify-between text-sm font-medium tracking-wide text-ink/70">
        <span>Homeownership readiness</span>
        <Link href="/profile" className="hover:text-brass">
          Your profile
        </Link>
      </header>
      <section className="grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20">
        <div>
          <p className="mb-6 text-sm font-medium text-brass">
            A clearer path to owning in the UAE
          </p>
          <h1 className="font-display text-5xl leading-tight tracking-tight text-ink sm:text-6xl">
            Turn the rent you already pay into a home you own.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-ink/70">
            Answer a few questions about your finances and get a clear, personal
            path to buying in the UAE.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/assess"
              className="rounded-card bg-brass px-6 py-3 text-center font-medium text-white shadow-sm transition hover:bg-brass/90"
            >
              Start your assessment
            </Link>
            <label className="sr-only" htmlFor="sample-profile">
              Load a sample profile
            </label>
            <select
              id="sample-profile"
              value={selectedProfile}
              onChange={(event) => {
                const name = event.target.value;
                setSelectedProfile(name);
                handleProfileLoad(name);
              }}
              className="rounded-card border border-ink/20 bg-transparent px-5 py-3 font-medium text-ink outline-none transition hover:border-brass focus:border-brass"
            >
              <option value="">Load a sample profile</option>
              <option value="Sarah">Load Sarah&apos;s profile</option>
              <option value="Omar">Load Omar&apos;s profile</option>
            </select>
          </div>
        </div>
        <div className="rounded-card border border-stone bg-white p-4 shadow-sm sm:p-6">
          <SkylineArtwork />
          <div className="mt-4 border-t border-stone pt-4">
            <p className="font-display text-2xl">
              Your home is a plan, not a guess.
            </p>
            <p className="mt-2 text-sm leading-6 text-ink/60">
              See what your rent could become, when you could be ready, and
              which homes fit.
            </p>
          </div>
        </div>
      </section>
      <p className="max-w-xl text-sm leading-6 text-ink/60">
        This gives you an estimate to guide your planning. Your bank will
        confirm the exact numbers when you apply.
      </p>
    </main>
  );
}
