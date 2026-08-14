"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProfile } from "@/lib/profile-context";

export default function ResultsPage() {
  const router = useRouter();
  const { profile } = useProfile();

  useEffect(() => {
    if (profile === null) router.replace("/");
  }, [profile, router]);

  if (!profile) return null;

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-6 py-12 sm:px-10 sm:py-16">
      <Link href="/" className="text-sm text-ink/60 hover:text-brass">← Home</Link>
      <div className="mt-16 rounded-card border border-stone bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-brass">Results</p>
        <h1 className="mt-3 font-display text-4xl">Your readiness results are coming next.</h1>
        <p className="mt-4 text-ink/70">Your profile is loaded. The calculation and results experience will be added in the next phase.</p>
      </div>
    </main>
  );
}
