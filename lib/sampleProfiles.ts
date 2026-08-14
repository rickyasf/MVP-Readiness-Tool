import type { UserProfile } from "@/lib/types";

export const SARAH: UserProfile = {
  monthlyIncome: 45000,
  residency: "UAE Resident",
  employmentStatus: "Salaried",
  monthlyRent: 12000,
  existingMonthlyDebt: 5000,
  currentSavings: 250000,
  savingsCapacity: 0.5,
  creditHistory: "Established",
  targetPropertyPrice: 1800000,
  desiredTimelineMonths: 15,
  preferredLocation: "Dubai Hills",
  preferredPropertyType: "1 Bedroom Apartment",
  documentsReady: {
    emiratesIdOrVisa: true,
    salaryCertificateOrTradeLicense: true,
    bankStatements: true,
    proofOfFundsSource: false,
  },
};

export const OMAR: UserProfile = {
  monthlyIncome: 30000,
  residency: "UAE Resident",
  employmentStatus: "Salaried",
  monthlyRent: 6500,
  existingMonthlyDebt: 1000,
  currentSavings: 250000,
  savingsCapacity: 0.3,
  creditHistory: "Established",
  targetPropertyPrice: 700000,
  desiredTimelineMonths: 6,
  preferredLocation: "Jumeirah Village Circle",
  preferredPropertyType: "Studio",
  documentsReady: {
    emiratesIdOrVisa: true,
    salaryCertificateOrTradeLicense: true,
    bankStatements: true,
    proofOfFundsSource: true,
  },
};

export const SAMPLE_PROFILES = { Sarah: SARAH, Omar: OMAR } as const;
