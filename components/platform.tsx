"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useProfile } from "@/lib/profile-context";
import { SHORTLIST_KEY } from "@/lib/property-utils";

export const TAB_ITEMS = [
  { label: "Profile", href: "/profile", locked: false },
  { label: "Assessment", href: "/assess", locked: false },
  { label: "Readiness", href: "/results", locked: true },
  { label: "Rent vs Buy", href: "/rent-vs-buy", locked: true },
  { label: "Properties", href: "/properties", locked: true },
  { label: "Financials", href: "/financials", locked: true },
] as const;

function readShortlistCount() {
  try {
    const stored = JSON.parse(
      window.sessionStorage.getItem(SHORTLIST_KEY) || "[]",
    );
    return Array.isArray(stored) ? stored.length : 0;
  } catch {
    return 0;
  }
}

export function TabBar({ active }: { active: string }) {
  const pathname = usePathname();
  const { profile } = useProfile();
  const [shortlistCount, setShortlistCount] = useState(0);

  useEffect(() => {
    setShortlistCount(readShortlistCount());
    const update = () => setShortlistCount(readShortlistCount());
    window.addEventListener("shortlist-updated", update);
    return () => window.removeEventListener("shortlist-updated", update);
  }, [pathname]);

  return (
    <nav
      className="border-b border-stone bg-paper"
      aria-label="Platform sections"
    >
      <div className="mx-auto flex w-full max-w-5xl gap-1 overflow-x-auto px-4 py-2 sm:px-8">
        {TAB_ITEMS.map((item) => {
          const isLocked = item.locked && !profile;
          const isActive = active === item.label;
          return isLocked ? (
            <span
              key={item.href}
              className="flex shrink-0 cursor-not-allowed items-center gap-1 rounded-card px-3 py-2 text-sm text-ink/30"
              aria-disabled="true"
              title="Complete your assessment to unlock this section"
            >
              {item.label}
              <span aria-hidden="true">·</span>
            </span>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1 rounded-card px-3 py-2 text-sm transition ${
                isActive
                  ? "bg-white font-medium text-ink shadow-sm"
                  : "text-ink/60 hover:bg-white/60 hover:text-ink"
              }`}
            >
              {item.label}
              {item.label === "Properties" && shortlistCount > 0 && (
                <span className="font-mono text-xs text-brass">
                  {shortlistCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function PlatformShell({
  active,
  children,
}: {
  active: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 sm:px-8">
        <Link
          href="/"
          className="text-sm font-medium tracking-wide text-ink/70 hover:text-brass"
        >
          Homeownership readiness
        </Link>
        <span className="hidden text-xs text-ink/45 sm:block">
          A clearer path to owning in the UAE
        </span>
      </header>
      <TabBar active={active} />
      {children}
    </>
  );
}

export function PageFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={`mx-auto min-h-screen w-full max-w-5xl px-6 py-10 sm:px-8 sm:py-14 ${className}`}
    >
      {children}
    </main>
  );
}

export function NextLink({
  href,
  children = "Next",
}: {
  href: string;
  children?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex rounded-card bg-brass px-5 py-3 font-medium text-white shadow-sm transition hover:bg-brass/90"
    >
      {children}
    </Link>
  );
}

export function GuardedPage({
  active,
  children,
}: {
  active: string;
  children: ReactNode;
}) {
  const { hydrated, profile } = useProfile();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && profile === null && pathname !== "/assess") {
      router.replace("/assess");
    }
  }, [hydrated, pathname, profile, router]);

  if (!hydrated || !profile) return null;
  return <PlatformShell active={active}>{children}</PlatformShell>;
}
