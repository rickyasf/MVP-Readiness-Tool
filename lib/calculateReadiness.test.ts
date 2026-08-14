import { describe, expect, it } from "vitest";

import { calculateReadiness, monthlyPayment } from "./calculateReadiness";
import { OMAR, SARAH } from "@/lib/sampleProfiles";
import type { UserProfile } from "@/lib/types";

const closeTo = (actual: number, expected: number, tolerance: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);

describe("monthlyPayment", () => {
  it("uses standard amortization at 5% over 25 years", () => {
    closeTo(monthlyPayment(1_440_000), 8418, 5);
    expect(monthlyPayment(0)).toBe(0);
  });
});

// Spec Section 6.6
describe("Sarah's acceptance test", () => {
  const result = calculateReadiness(SARAH);

  it("derives the required cash, gap and plan figures", () => {
    expect(result.downPayment).toBe(360_000);
    expect(result.feeBuffer).toBe(126_000);
    expect(result.requiredCash).toBe(486_000);
    expect(result.cashGap).toBe(236_000);
    closeTo(result.projectedEMI, 8400, 50);
    closeTo(result.projectedDBR, 0.3, 0.005);
    closeTo(result.recommendedMonthlySavings, 15_733, 50);
    closeTo(result.estimatedReadinessMonths, 10.5, 0.1);
    expect(result.calculatedSavingsCapacity).toBe(22_500);
  });

  it("produces 4 green and 2 amber dimensions in spec order", () => {
    expect(result.dimensions.map((d) => [d.label, d.status])).toEqual([
      ["Income affordability", "Green"],
      ["Debt burden", "Green"],
      ["UAE credit history", "Green"],
      ["Down payment", "Amber"],
      ["Monthly affordability", "Green"],
      ["Documentation", "Amber"],
    ]);
  });

  it("scores in the Almost There band", () => {
    closeTo(result.score, 63, 2);
    expect(result.band).toBe("Almost There");
  });
});

// Spec Section 6.7
describe("Omar's acceptance test", () => {
  const result = calculateReadiness(OMAR);

  it("derives the required cash, gap and plan figures", () => {
    expect(result.downPayment).toBe(140_000);
    expect(result.feeBuffer).toBe(49_000);
    expect(result.requiredCash).toBe(189_000);
    expect(result.cashGap).toBe(0);
    closeTo(result.projectedEMI, 3300, 50);
    closeTo(result.projectedDBR, 0.14, 0.005);
    expect(result.recommendedMonthlySavings).toBe(0);
    expect(result.calculatedSavingsCapacity).toBe(9000);
    expect(result.estimatedReadinessMonths).toBe(0);
  });

  it("produces 6 green dimensions", () => {
    expect(result.dimensions.every((d) => d.status === "Green")).toBe(true);
    expect(result.dimensions).toHaveLength(6);
  });

  it("scores in the Ready Now band", () => {
    closeTo(result.score, 92, 3);
    expect(result.band).toBe("Ready Now");
  });
});

describe("residency rules", () => {
  const base: UserProfile = { ...SARAH };

  it("drops the LTV cap to 55% for non-residents", () => {
    const result = calculateReadiness({ ...base, residency: "Non-Resident" });
    expect(result.ltvCap).toBe(0.55);
    expect(result.downPayment).toBeCloseTo(810_000, 6);
    expect(result.requiredCash).toBeCloseTo(936_000, 6);
  });

  it("drops the LTV cap to 65% above AED 5M", () => {
    const result = calculateReadiness({
      ...base,
      targetPropertyPrice: 6_000_000,
    });
    expect(result.ltvCap).toBe(0.65);
    expect(result.dbrCap).toBe(0.5);
  });

  it("gives UAE nationals a higher income multiplier and DBR cap", () => {
    const result = calculateReadiness({ ...base, residency: "UAE National" });
    expect(result.dbrCap).toBe(0.6);
  });
});

describe("dimension thresholds", () => {
  it("flags a red down payment under 40% funded", () => {
    const result = calculateReadiness({ ...SARAH, currentSavings: 100_000 });
    expect(result.dimensions[3].status).toBe("Red");
  });

  it("flags an amber monthly affordability up to 130% of rent", () => {
    const result = calculateReadiness({ ...SARAH, monthlyRent: 7000 });
    expect(result.dimensions[4].status).toBe("Amber");
  });

  it("flags a red monthly affordability above 130% of rent", () => {
    const result = calculateReadiness({ ...SARAH, monthlyRent: 5000 });
    expect(result.dimensions[4].status).toBe("Red");
  });

  it("flags a red debt burden above the DBR cap", () => {
    const result = calculateReadiness({
      ...SARAH,
      existingMonthlyDebt: 20_000,
    });
    expect(result.dimensions[1].status).toBe("Red");
  });

  it("maps credit history and document count directly", () => {
    const limited = calculateReadiness({ ...SARAH, creditHistory: "Limited" });
    expect(limited.dimensions[2].status).toBe("Amber");

    const none = calculateReadiness({ ...SARAH, creditHistory: "None" });
    expect(none.dimensions[2].status).toBe("Red");

    const noDocs = calculateReadiness({
      ...SARAH,
      documentsReady: {
        emiratesIdOrVisa: true,
        salaryCertificateOrTradeLicense: false,
        bankStatements: false,
        proofOfFundsSource: false,
      },
    });
    expect(noDocs.dimensions[5].status).toBe("Red");
  });
});

describe("edge cases", () => {
  it("never reports a negative gap when savings exceed the requirement", () => {
    const result = calculateReadiness({ ...SARAH, currentSavings: 900_000 });
    expect(result.cashGap).toBe(0);
    expect(result.estimatedReadinessMonths).toBe(0);
  });

  it("reports an unreachable timeline when there is no savings capacity", () => {
    const result = calculateReadiness({ ...SARAH, savingsCapacity: 0 });
    expect(result.estimatedReadinessMonths).toBe(Number.POSITIVE_INFINITY);
    closeTo(result.score, 44, 2);
    expect(result.band).toBe("Almost There");
  });

  it("keeps the score within 0-100 for a weak profile", () => {
    const weak = calculateReadiness({
      ...SARAH,
      monthlyIncome: 12_000,
      currentSavings: 0,
      existingMonthlyDebt: 4000,
      creditHistory: "None",
      savingsCapacity: 0.1,
      documentsReady: {
        emiratesIdOrVisa: false,
        salaryCertificateOrTradeLicense: false,
        bankStatements: false,
        proofOfFundsSource: false,
      },
    });
    expect(weak.score).toBeGreaterThanOrEqual(0);
    expect(weak.score).toBeLessThanOrEqual(100);
    expect(weak.band).toBe("Just Getting Started");
  });
});
