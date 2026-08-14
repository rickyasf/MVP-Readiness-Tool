import type {
  CreditHistory,
  DimensionResult,
  ReadinessResult,
  Residency,
  UserProfile,
} from "@/lib/types";

const MORTGAGE_RATE = 0.05;
const MORTGAGE_YEARS = 25;
const FEE_BUFFER_RATE = 0.07;
const HIGH_VALUE_PRICE_THRESHOLD = 5_000_000;

interface ResidencyRules {
  ltvStandard: number;
  ltvHighValue: number;
  incomeMultiplier: number;
  dbrCap: number;
}

const RESIDENCY_RULES: Record<Residency, ResidencyRules> = {
  "UAE National": {
    ltvStandard: 0.8,
    ltvHighValue: 0.65,
    incomeMultiplier: 8,
    dbrCap: 0.6,
  },
  "UAE Resident": {
    ltvStandard: 0.8,
    ltvHighValue: 0.65,
    incomeMultiplier: 7,
    dbrCap: 0.5,
  },
  "Non-Resident": {
    ltvStandard: 0.55,
    ltvHighValue: 0.55,
    incomeMultiplier: 7,
    dbrCap: 0.5,
  },
};

const CREDIT_STATUS: Record<CreditHistory, DimensionResult["status"]> = {
  Established: "Green",
  Limited: "Amber",
  None: "Red",
};

const CREDIT_SCORE_VALUE: Record<CreditHistory, number> = {
  Established: 100,
  Limited: 55,
  None: 10,
};

export function ltvCapFor(residency: Residency, price: number): number {
  const rules = RESIDENCY_RULES[residency];
  return price > HIGH_VALUE_PRICE_THRESHOLD
    ? rules.ltvHighValue
    : rules.ltvStandard;
}

export function monthlyPayment(
  loanAmount: number,
  annualRate = MORTGAGE_RATE,
  years = MORTGAGE_YEARS,
): number {
  if (loanAmount <= 0) return 0;
  const months = years * 12;
  if (annualRate === 0) return loanAmount / months;
  const monthlyRate = annualRate / 12;
  return (
    (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
  );
}

function countDocuments(documentsReady: UserProfile["documentsReady"]): number {
  return Object.values(documentsReady).filter(Boolean).length;
}

function aed(value: number): string {
  return `AED ${Math.round(value).toLocaleString("en-US")}`;
}

function percent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

export function calculateReadiness(profile: UserProfile): ReadinessResult {
  const rules = RESIDENCY_RULES[profile.residency];
  const ltvCap = ltvCapFor(profile.residency, profile.targetPropertyPrice);

  // Cash amounts are whole dirhams: rounding here keeps the derived figures
  // free of binary floating-point dust (a 20% down payment on AED 1.8M must
  // read as 360,000, not 359,999.99999999994).
  const loanAmount = Math.round(profile.targetPropertyPrice * ltvCap);
  const downPayment = profile.targetPropertyPrice - loanAmount;
  const feeBuffer = Math.round(profile.targetPropertyPrice * FEE_BUFFER_RATE);
  const requiredCash = downPayment + feeBuffer;
  const currentCash = profile.currentSavings;
  const cashGap = Math.max(0, requiredCash - currentCash);
  const projectedEMI = monthlyPayment(loanAmount);
  const projectedDBR =
    profile.monthlyIncome > 0
      ? (profile.existingMonthlyDebt + projectedEMI) / profile.monthlyIncome
      : Number.POSITIVE_INFINITY;

  const recommendedMonthlySavings =
    profile.desiredTimelineMonths > 0
      ? cashGap / profile.desiredTimelineMonths
      : cashGap;
  const calculatedSavingsCapacity =
    profile.monthlyIncome * profile.savingsCapacity;
  const estimatedReadinessMonths =
    cashGap === 0
      ? 0
      : calculatedSavingsCapacity > 0
        ? cashGap / calculatedSavingsCapacity
        : Number.POSITIVE_INFINITY;

  // --- Dimensions (exactly 6, order per spec Section 6.3) ---
  const annualIncome = profile.monthlyIncome * 12;
  const borrowingCap = rules.incomeMultiplier * annualIncome;

  const incomeStatus: DimensionResult["status"] =
    loanAmount > borrowingCap
      ? "Red"
      : loanAmount >= 0.9 * borrowingCap
        ? "Amber"
        : "Green";

  const debtStatus: DimensionResult["status"] =
    projectedDBR > rules.dbrCap
      ? "Red"
      : projectedDBR > 0.7 * rules.dbrCap
        ? "Amber"
        : "Green";

  const fundedRatio = requiredCash > 0 ? currentCash / requiredCash : 1;
  const downPaymentStatus: DimensionResult["status"] =
    fundedRatio >= 1 ? "Green" : fundedRatio >= 0.4 ? "Amber" : "Red";

  const rentComparison = profile.monthlyRent > 0 ? projectedEMI / profile.monthlyRent : Number.POSITIVE_INFINITY;
  const monthlyStatus: DimensionResult["status"] =
    rentComparison <= 1.1 ? "Green" : rentComparison <= 1.3 ? "Amber" : "Red";

  const documentsCheckedCount = countDocuments(profile.documentsReady);
  const documentationStatus: DimensionResult["status"] =
    documentsCheckedCount >= 4
      ? "Green"
      : documentsCheckedCount >= 2
        ? "Amber"
        : "Red";

  const dimensions: DimensionResult[] = [
    {
      label: "Income affordability",
      status: incomeStatus,
      note:
        incomeStatus === "Green"
          ? `Your income comfortably supports the ${aed(loanAmount)} you'd need to borrow.`
          : incomeStatus === "Amber"
            ? `The ${aed(loanAmount)} you'd need to borrow is close to the most lenders will lend on your income.`
            : `Lenders will usually cap your borrowing near ${aed(borrowingCap)}, below the ${aed(loanAmount)} you'd need.`,
    },
    {
      label: "Debt burden",
      status: debtStatus,
      note:
        debtStatus === "Green"
          ? `Your loan payments would use about ${percent(projectedDBR)} of your income — well within what lenders allow.`
          : debtStatus === "Amber"
            ? `Your loan payments would use about ${percent(projectedDBR)} of your income, near the ${percent(rules.dbrCap)} lenders allow.`
            : `Your loan payments would use about ${percent(projectedDBR)} of your income, above the ${percent(rules.dbrCap)} lenders allow.`,
    },
    {
      label: "UAE credit history",
      status: CREDIT_STATUS[profile.creditHistory],
      note:
        profile.creditHistory === "Established"
          ? "You have a UAE borrowing record lenders can check."
          : profile.creditHistory === "Limited"
            ? "You have some UAE borrowing history, but lenders will want to see more."
            : "You have no UAE borrowing history yet, which makes lenders cautious.",
    },
    {
      label: "Down payment",
      status: downPaymentStatus,
      note:
        downPaymentStatus === "Green"
          ? `You already have the ${aed(requiredCash)} of cash you'll need upfront.`
          : `You have ${percent(fundedRatio)} of the ${aed(requiredCash)} cash you'll need upfront.`,
    },
    {
      label: "Monthly affordability",
      status: monthlyStatus,
      note:
        monthlyStatus === "Green"
          ? `Your monthly payment of about ${aed(projectedEMI)} is close to the ${aed(profile.monthlyRent)} rent you pay now.`
          : monthlyStatus === "Amber"
            ? `Your monthly payment of about ${aed(projectedEMI)} is somewhat more than the ${aed(profile.monthlyRent)} rent you pay now.`
            : `Your monthly payment of about ${aed(projectedEMI)} is well above the ${aed(profile.monthlyRent)} rent you pay now.`,
    },
    {
      label: "Documentation",
      status: documentationStatus,
      note: `You have ${documentsCheckedCount} of the 4 documents lenders ask for.`,
    },
  ];

  // --- Composite score (spec Section 6.4) ---
  const cashReadinessScore =
    requiredCash > 0 ? Math.min(100, (currentCash / requiredCash) * 100) : 100;
  const borrowingCapacityScore = Number.isFinite(projectedDBR)
    ? Math.max(0, (1 - projectedDBR / rules.dbrCap) * 100)
    : 0;
  const timelineFitScore =
    recommendedMonthlySavings > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (calculatedSavingsCapacity / recommendedMonthlySavings) * 100,
          ),
        )
      : 100;
  const eligibilityScore =
    0.6 * CREDIT_SCORE_VALUE[profile.creditHistory] +
    0.4 * ((documentsCheckedCount / 4) * 100);

  const score = Math.round(
    0.4 * cashReadinessScore +
      0.25 * borrowingCapacityScore +
      0.2 * timelineFitScore +
      0.15 * eligibilityScore,
  );

  const band: ReadinessResult["band"] =
    score >= 75 ? "Ready Now" : score >= 40 ? "Almost There" : "Just Getting Started";

  return {
    score,
    band,
    dimensions,
    requiredCash,
    currentCash,
    cashGap,
    recommendedMonthlySavings,
    estimatedReadinessMonths,
    downPayment,
    feeBuffer,
    loanAmount,
    projectedEMI,
    projectedDBR,
    calculatedSavingsCapacity,
    ltvCap,
    dbrCap: rules.dbrCap,
  };
}
