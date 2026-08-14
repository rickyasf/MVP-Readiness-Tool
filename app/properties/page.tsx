"use client";

import { useEffect, useMemo, useState } from "react";
import properties from "@/data/properties.json";
import { PropertyArtwork } from "@/components/artwork";
import { GuardedPage, NextLink, PageFrame } from "@/components/platform";
import {
  matchingProperties,
  SHORTLIST_KEY,
  shortlistFromStorage,
  toggleShortlist,
} from "@/lib/property-utils";
import { useProfile } from "@/lib/profile-context";
import type { Property } from "@/lib/types";

function formatAED(value: number) {
  return `AED ${Math.round(value).toLocaleString("en-US")}`;
}

export default function PropertiesPage() {
  const { profile } = useProfile();
  const [shortlist, setShortlist] = useState<string[]>([]);
  const matched = useMemo(
    () =>
      profile ? matchingProperties(properties as Property[], profile) : [],
    [profile],
  );

  useEffect(
    () => setShortlist(shortlistFromStorage(window.sessionStorage)),
    [],
  );

  function changeShortlist(id: string) {
    const next = toggleShortlist(shortlist, id);
    setShortlist(next);
    window.sessionStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("shortlist-updated"));
  }

  return (
    <GuardedPage active="Properties">
      <PageFrame>
        <p className="text-sm font-medium text-brass">Properties for you</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="mt-3 font-display text-4xl">
            A shortlist that fits your target.
          </h1>
          <p className="font-mono text-sm text-ink/60">
            {shortlist.length} shortlisted
          </p>
        </div>
        <p className="mt-4 max-w-2xl leading-7 text-ink/65">
          Five illustrative matches near your target price, with your preferred
          area and home type ranked first.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {matched.map((property) => {
            const saved = shortlist.includes(property.id);
            return (
              <article
                key={property.id}
                className="overflow-hidden rounded-card border border-stone bg-white shadow-sm"
              >
                <div className="bg-stone/50 p-3">
                  <PropertyArtwork id={property.id} type={property.type} />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-medium">{property.name}</h2>
                      <p className="mt-1 text-sm text-ink/60">
                        {property.area}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm">
                      {formatAED(property.price)}
                    </p>
                  </div>
                  <p className="mt-4 text-sm text-ink/60">
                    {property.type === "Studio"
                      ? "Studio"
                      : `${property.bedrooms} ${
                          property.bedrooms === 1 ? "bedroom" : "bedrooms"
                        }`}
                  </p>
                  <button
                    type="button"
                    onClick={() => changeShortlist(property.id)}
                    className={`mt-5 w-full rounded-card px-4 py-2.5 text-sm font-medium transition ${
                      saved
                        ? "bg-sage text-white"
                        : "border border-ink/20 text-ink hover:border-brass"
                    }`}
                  >
                    {saved ? "Shortlisted" : "Add to shortlist"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-12 flex justify-end border-t border-stone pt-6">
          <NextLink href="/financials">Next: Financials</NextLink>
        </div>
      </PageFrame>
    </GuardedPage>
  );
}
