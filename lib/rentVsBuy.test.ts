import { describe, expect, it } from "vitest";
import { calculateReadiness, monthlyPayment } from "@/lib/calculateReadiness";
import {
  COMPARISON_MONTHS,
  compareRentVsBuy,
  cumulativeRent,
  remainingBalance,
  rentForMonth,
} from "@/lib/rentVsBuy";
import { OMAR, SARAH } from "@/lib/sampleProfiles";
import type { UserProfile } from "@/lib/types";

function comparisonFor(profile: UserProfile) {
  const result = calculateReadiness(profile);
  return compareRentVsBuy(
    profile,
    result.loanAmount,
    result.downPayment,
    result.feeBuffer,
  );
}

describe("rentForMonth", () => {
  it("holds rent flat within a year and escalates 5% each anniversary", () => {
    expect(rentForMonth(10000, 0)).toBe(10000);
    expect(rentForMonth(10000, 11)).toBe(10000);
    expect(rentForMonth(10000, 12)).toBeCloseTo(10500, 6);
    expect(rentForMonth(10000, 24)).toBeCloseTo(11025, 6);
  });
});

describe("cumulativeRent", () => {
  it("sums a flat first year", () => {
    expect(cumulativeRent(10000, 12)).toBeCloseTo(120000, 6);
  });

  it("sums two years with one escalation", () => {
    expect(cumulativeRent(10000, 24)).toBeCloseTo(246000, 6);
  });

  it("is zero over zero months", () => {
    expect(cumulativeRent(10000, 0)).toBe(0);
  });
});

describe("remainingBalance", () => {
  it("equals the loan amount before any payment", () => {
    expect(remainingBalance(1_000_000, 0)).toBeCloseTo(1_000_000, 6);
  });

  it("reduces the balance by the principal portion of the first payment", () => {
    const emi = monthlyPayment(1_000_000);
    const firstInterest = 1_000_000 * (0.05 / 12);
    const expected = 1_000_000 - (emi - firstInterest);
    expect(remainingBalance(1_000_000, 1)).toBeCloseTo(expected, 6);
  });

  it("is fully repaid at the end of the term", () => {
    expect(remainingBalance(1_000_000, 300)).toBe(0);
    expect(remainingBalance(1_000_000, 400)).toBe(0);
  });

  it("returns zero for a cash purchase", () => {
    expect(remainingBalance(0, 60)).toBe(0);
  });
});

describe("compareRentVsBuy", () => {
  it("starts the buyer behind by exactly the upfront fees", () => {
    const readiness = calculateReadiness(SARAH);
    const comparison = comparisonFor(SARAH);
    const start = comparison.points[0];
    expect(start.renterNet).toBe(SARAH.currentSavings);
    expect(start.ownerNet).toBeCloseTo(
      SARAH.currentSavings - readiness.feeBuffer,
      6,
    );
    expect(start.renterNet - start.ownerNet).toBeCloseTo(readiness.feeBuffer, 6);
  });

  it("reports the mortgage payment and its gap to current rent", () => {
    const readiness = calculateReadiness(SARAH);
    const comparison = comparisonFor(SARAH);
    expect(comparison.monthlyPaymentAmount).toBeCloseTo(readiness.projectedEMI, 6);
    expect(comparison.monthlyRent).toBe(SARAH.monthlyRent);
    expect(comparison.monthlyDifference).toBeCloseTo(
      comparison.monthlyPaymentAmount +
        comparison.monthlyOwnershipCost -
        SARAH.monthlyRent,
      6,
    );
  });

  it("charges service charges at 1.2% of price a year", () => {
    const comparison = comparisonFor(SARAH);
    expect(comparison.monthlyOwnershipCost).toBeCloseTo(
      (SARAH.targetPropertyPrice * 0.012) / 12,
      6,
    );
  });

  it("covers 10 years month by month", () => {
    const comparison = comparisonFor(SARAH);
    expect(comparison.points).toHaveLength(COMPARISON_MONTHS + 1);
    expect(comparison.points[COMPARISON_MONTHS].month).toBe(120);
  });

  it("accumulates rent and owner outflow monotonically", () => {
    const comparison = comparisonFor(SARAH);
    for (let i = 1; i < comparison.points.length; i += 1) {
      expect(comparison.points[i].rentPaid).toBeGreaterThan(
        comparison.points[i - 1].rentPaid,
      );
      expect(comparison.points[i].ownerOutflow).toBeGreaterThan(
        comparison.points[i - 1].ownerOutflow,
      );
    }
  });

  it("grows equity as principal is repaid and value appreciates", () => {
    const readiness = calculateReadiness(SARAH);
    const comparison = comparisonFor(SARAH);
    expect(comparison.points[0].equity).toBeCloseTo(readiness.downPayment, 6);
    expect(comparison.points[120].equity).toBeGreaterThan(
      comparison.points[0].equity,
    );
    expect(comparison.points[120].propertyValue).toBeCloseTo(
      SARAH.targetPropertyPrice * Math.pow(1.03, 10),
      4,
    );
  });

  it("finds a crossover month where the buyer's net position overtakes renting", () => {
    const comparison = comparisonFor(SARAH);
    expect(comparison.crossoverMonth).not.toBeNull();
    const month = comparison.crossoverMonth as number;
    const at = comparison.points[month];
    const before = comparison.points[month - 1];
    expect(at.ownerNet).toBeGreaterThanOrEqual(at.renterNet);
    expect(before.ownerNet).toBeLessThan(before.renterNet);
  });

  it("reports 3, 5 and 10 year horizons consistent with the monthly series", () => {
    const comparison = comparisonFor(SARAH);
    expect(comparison.horizons.map((h) => h.years)).toEqual([3, 5, 10]);
    for (const horizon of comparison.horizons) {
      const point = comparison.points[horizon.years * 12];
      expect(horizon.rentPaid).toBeCloseTo(point.rentPaid, 6);
      expect(horizon.equity).toBeCloseTo(point.equity, 6);
      expect(horizon.netAdvantage).toBeCloseTo(point.ownerNet - point.renterNet, 6);
    }
  });

  it("shows the buyer ahead by ten years for both sample profiles", () => {
    for (const profile of [SARAH, OMAR]) {
      const tenYears = comparisonFor(profile).horizons[2];
      expect(tenYears.netAdvantage).toBeGreaterThan(0);
      expect(tenYears.rentPaid).toBeGreaterThan(0);
    }
  });

  it("handles a renter who pays no rent today", () => {
    const comparison = comparisonFor({ ...SARAH, monthlyRent: 0 });
    expect(comparison.points[120].rentPaid).toBe(0);
    expect(comparison.monthlyDifference).toBeGreaterThan(0);
    for (const point of comparison.points) {
      expect(Number.isFinite(point.ownerNet)).toBe(true);
      expect(Number.isFinite(point.renterNet)).toBe(true);
    }
  });

  it("produces finite figures for a cash purchase with no loan", () => {
    const profile: UserProfile = {
      ...OMAR,
      residency: "Non-Resident",
      targetPropertyPrice: 700000,
      currentSavings: 900000,
    };
    const comparison = comparisonFor(profile);
    expect(comparison.monthlyPaymentAmount).toBeGreaterThan(0);
    for (const point of comparison.points) {
      expect(Number.isNaN(point.ownerNet)).toBe(false);
      expect(Number.isNaN(point.equity)).toBe(false);
    }
  });

  it("never yields NaN or Infinity anywhere in the series", () => {
    const profile: UserProfile = {
      ...SARAH,
      monthlyIncome: 0,
      monthlyRent: 0,
      currentSavings: 0,
      targetPropertyPrice: 0,
    };
    const comparison = comparisonFor(profile);
    for (const point of comparison.points) {
      for (const value of Object.values(point)) {
        expect(Number.isFinite(value)).toBe(true);
      }
    }
    expect(Number.isFinite(comparison.monthlyDifference)).toBe(true);
  });
});
