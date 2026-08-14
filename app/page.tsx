"use client";

import Link from "next/link";
import { useProfile } from "@/lib/profile-context";

export default function Home() {
  const { loadProfile } = useProfile();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-between px-6 py-12 sm:px-10 sm:py-16">
      <header className="text-sm font-medium tracking-wide text-ink/70">Homeownership readiness</header>
      <section className="max-w-2xl py-16">
        <p className="mb-6 text-sm font-medium text-brass">A clearer path to owning in the UAE</p>
        <h1 className="font-display text-5xl leading-tight tracking-tight text-ink sm:text-6xl">
          Know exactly what it takes to own your home.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-ink/70">
          Answer a few questions about your finances and get a clear, personal path to buying in the UAE.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/assess" className="rounded-card bg-brass px-6 py-3 text-center font-medium text-white shadow-sm transition hover:bg-brass/90">
            Start your assessment
          </Link>
          <button type="button" onClick={() => loadProfile("Sarah")} className="rounded-card border border-ink/20 px-6 py-3 font-medium text-ink transition hover:border-brass hover:text-brass">
            Try it with a sample profile
          </button>
        </div>
      </section>
      <p className="max-w-xl text-sm leading-6 text-ink/60">
        This gives you an estimate to guide your planning. Your bank will confirm the exact numbers when you apply.
      </p>
    </main>
  );
}
