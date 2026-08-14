import type { Property, UserProfile } from "@/lib/types";

export const SHORTLIST_KEY = "homeownership-readiness-shortlist";

export function matchingProperties(
  properties: Property[],
  profile: Pick<
    UserProfile,
    "targetPropertyPrice" | "preferredLocation" | "preferredPropertyType"
  >,
) {
  const target = profile.targetPropertyPrice;
  const inWindow = properties.filter(
    (property) =>
      property.price >= target * 0.85 && property.price <= target * 1.15,
  );
  const candidates = inWindow.length >= 5 ? inWindow : properties;
  const location = profile.preferredLocation.toLowerCase();

  return candidates
    .map((property) => {
      const area = property.area.toLowerCase();
      const locationMatch = area.includes(location) || location.includes(area);
      const typeMatch = property.type === profile.preferredPropertyType;
      return {
        property,
        score: (locationMatch ? 2 : 0) + (typeMatch ? 1 : 0),
        distance: Math.abs(property.price - target),
        inWindow:
          property.price >= target * 0.85 && property.price <= target * 1.15,
      };
    })
    .sort(
      (left, right) =>
        Number(right.inWindow) - Number(left.inWindow) ||
        right.score - left.score ||
        left.distance - right.distance,
    )
    .slice(0, 5)
    .map(({ property }) => property);
}

export function shortlistFromStorage(storage: Storage | null) {
  if (!storage) return [] as string[];
  try {
    const value = JSON.parse(storage.getItem(SHORTLIST_KEY) || "[]");
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function toggleShortlist(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
