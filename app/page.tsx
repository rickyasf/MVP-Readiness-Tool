"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-between px-6 py-12 sm:px-10 sm:py-16">
      <header className="text-sm font-medium tracking-wide text-ink/70">
        Homeownership readiness
      </header>
      <section className="max-w-2xl py-16">
        <p className="mb-6 text-sm font-medium text-brass">
          A clearer path to owning in the UAE
        </p>
        <h1 className="font-display text-5xl leading-tight tracking-tight text-ink sm:text-6xl">
          Know exactly what it takes to own your home.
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
      </section>
      <p className="max-w-xl text-sm leading-6 text-ink/60">
        This gives you an estimate to guide your planning. Your bank will
        confirm the exact numbers when you apply.
      </p>
    </main>
  );
}
