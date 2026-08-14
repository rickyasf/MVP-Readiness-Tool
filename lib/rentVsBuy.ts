import { monthlyPayment } from "@/lib/calculateReadiness";
import type { RentVsBuyResult, RentVsBuyPoint, HorizonComparison, UserProfile } from "@/lib/types";

export const RENT_ESCALATION_RATE = 0.05;
export const APPRECIATION_RATE = 0.03;
export const OWNERSHIP_COST_RATE = 0.012;
export const COMPARISON_MONTHS = 120;
export const HORIZON_YEARS = [3, 5, 10] as const;

const MORTGAGE_RATE = 0.05;
const MORTGAGE_MONTHS = 25 * 12;

/** Rent for a given month, escalating once every 12 months. */
export function rentForMonth(baseRent: number, monthIndex: number): number {
  return baseRent * Math.pow(1 + RENT_ESCALATION_RATE, Math.floor(monthIndex / 12));
}

/** Cumulative rent paid over the first `months` months. */
export function cumulativeRent(baseRent: number, months: number): number {
  let total = 0;
  for (let m = 0; m < months; m += 1) {
    total += rentForMonth(baseRent, m);
  }
  return total;
}

/** Outstanding loan balance after `months` payments of a fully amortising loan. */
export function remainingBalance(
  loanAmount: number,
  months: number,
  annualRate = MORTGAGE_RATE,
  termMonths = MORTGAGE_MONTHS,
): number {
  if (loanAmount <= 0) return 0;
  if (months >= termMonths) return 0;
  const emi = monthlyPayment(loanAmount, annualRate, termMonths / 12);
  if (annualRate === 0) return Math.max(0, loanAmount - emi * months);
  const r = annualRate / 12;
  const growth = Math.pow(1 + r, months);
  return Math.max(0, loanAmount * growth - emi * ((growth - 1) / r));
}

/**
 * Compares two futures that both start from the same savings: keep renting, or
 * buy the target property today. Net position is savings minus everything paid
 * out, plus (for the buyer) the equity held in the property. The buyer starts
 * behind by the upfront fees, which are spent rather than converted to equity,
 * and catches up as rent escalates while the mortgage principal is repaid.
 */
export function compareRentVsBuy(
  profile: UserProfile,
  loanAmount: number,
  downPayment: number,
  feeBuffer: number,
): RentVsBuyResult {
  const price = profile.targetPropertyPrice;
  const emi = monthlyPayment(loanAmount);
  const monthlyOwnershipCost = (price * OWNERSHIP_COST_RATE) / 12;
  const monthlyOwnershipOutflow = emi + monthlyOwnershipCost;
  const startingSavings = profile.currentSavings;

  const points: RentVsBuyPoint[] = [];
  let rentPaid = 0;
  let ownerOutflow = 0;

  for (let month = 0; month <= COMPARISON_MONTHS; month += 1) {
    if (month > 0) {
      rentPaid += rentForMonth(profile.monthlyRent, month - 1);
      ownerOutflow += monthlyOwnershipOutflow;
    }
    const propertyValue = price * Math.pow(1 + APPRECIATION_RATE, month / 12);
    const equity = propertyValue - remainingBalance(loanAmount, month);
    points.push({
      month,
      rentPaid,
      ownerOutflow: ownerOutflow + downPayment + feeBuffer,
      equity,
      propertyValue,
      renterNet: startingSavings - rentPaid,
      // Down payment leaves savings but returns as equity, so only the fees are
      // a true loss to the buyer's opening position.
      ownerNet: startingSavings - feeBuffer - ownerOutflow + (equity - downPayment),
    });
  }

  const crossoverPoint = points.find(
    (point) => point.month > 0 && point.ownerNet >= point.renterNet,
  );

  const horizons: HorizonComparison[] = HORIZON_YEARS.map((years) => {
    const point = points[years * 12];
    return {
      years,
      rentPaid: point.rentPaid,
      ownerPaid: point.ownerOutflow,
      equity: point.equity,
      renterNet: point.renterNet,
      ownerNet: point.ownerNet,
      netAdvantage: point.ownerNet - point.renterNet,
    };
  });

  return {
    points,
    horizons,
    monthlyPaymentAmount: emi,
    monthlyOwnershipCost,
    monthlyRent: profile.monthlyRent,
    monthlyDifference: monthlyOwnershipOutflow - profile.monthlyRent,
    crossoverMonth: crossoverPoint ? crossoverPoint.month : null,
    rentAvoidedOverTerm: points[COMPARISON_MONTHS].rentPaid,
    equityAtTenYears: points[COMPARISON_MONTHS].equity,
  };
}
