import { describe, expect, it } from "vitest";
import { matchingProperties, toggleShortlist } from "@/lib/property-utils";
import type { Property } from "@/lib/types";

const properties: Property[] = [
  { id: "jvc-1", name: "JVC One", area: "Jumeirah Village Circle", type: "Studio", price: 600000, bedrooms: 0 },
  { id: "jvc-2", name: "JVC Two", area: "Jumeirah Village Circle", type: "Studio", price: 700000, bedrooms: 0 },
  { id: "other-1", name: "Other One", area: "Dubai Marina", type: "1 Bedroom Apartment", price: 700000, bedrooms: 1 },
  { id: "other-2", name: "Other Two", area: "Dubai Marina", type: "2 bedroom Apartment", price: 750000, bedrooms: 2 },
  { id: "other-3", name: "Other Three", area: "Downtown Dubai", type: "1 Bedroom Apartment", price: 800000, bedrooms: 1 },
  { id: "other-4", name: "Other Four", area: "Business Bay", type: "1 Bedroom Apartment", price: 900000, bedrooms: 1 },
];

describe("property helpers", () => {
  it("keeps five in-window candidates when the inventory supports them", () => {
    const expanded = [...properties, { ...properties[0], id: "jvc-3", price: 650000 }, { ...properties[0], id: "jvc-4", price: 680000 }, { ...properties[0], id: "jvc-5", price: 720000 }];
    const matches = matchingProperties(expanded, { targetPropertyPrice: 700000, preferredLocation: "Jumeirah Village Circle", preferredPropertyType: "Studio" });
    expect(matches).toHaveLength(5);
    expect(matches.every((property) => property.price >= 595000 && property.price <= 805000)).toBe(true);
    expect(matches.slice(0, 3).every((property) => property.area === "Jumeirah Village Circle" && property.type === "Studio")).toBe(true);
  });

  it("toggles shortlist ids without duplicates", () => {
    expect(toggleShortlist([], "a")).toEqual(["a"]);
    expect(toggleShortlist(["a"], "a")).toEqual([]);
    expect(toggleShortlist(["a"], "b")).toEqual(["a", "b"]);
  });
});
