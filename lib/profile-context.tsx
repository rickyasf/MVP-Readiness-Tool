"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { OMAR, SARAH, SAMPLE_PROFILES } from "@/lib/sampleProfiles";
import type { UserProfile } from "@/lib/types";

const STORAGE_KEY = "homeownership-readiness-profile";
// Property inventory is illustrative sample data, not live listings.

interface ProfileContextValue {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  loadProfile: (name: keyof typeof SAMPLE_PROFILES) => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedProfile = window.sessionStorage.getItem(STORAGE_KEY);
    if (savedProfile) {
      try {
        setProfileState(JSON.parse(savedProfile) as UserProfile);
      } catch {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile: hydrated ? profile : null,
      setProfile: (nextProfile) => {
        setProfileState(nextProfile);
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
      },
      clearProfile: () => {
        setProfileState(null);
        window.sessionStorage.removeItem(STORAGE_KEY);
      },
      loadProfile: (name) => {
        const nextProfile = name === "Sarah" ? SARAH : OMAR;
        setProfileState(nextProfile);
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
      },
    }),
    [hydrated, profile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used within ProfileProvider");
  return context;
}
