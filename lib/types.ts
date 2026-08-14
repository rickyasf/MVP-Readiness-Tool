export type Residency = "UAE National" | "UAE Resident" | "Non-Resident";
export type Employment = "Salaried" | "Self-Employed";
export type CreditHistory = "Established" | "Limited" | "None";

export interface UserProfile {
  monthlyIncome: number;
  residency: Residency;
  employmentStatus: Employment;
  monthlyRent: number;
  existingMonthlyDebt: number;
  currentSavings: number;
  savingsCapacity: number;
  creditHistory: CreditHistory;
  targetPropertyPrice: number;
  desiredTimelineMonths: number;
  preferredLocation: string;
  preferredPropertyType: "Studio" | "1 Bedroom Apartment" | "2 bedroom Apartment";
  documentsReady: {
    emiratesIdOrVisa: boolean;
    salaryCertificateOrTradeLicense: boolean;
    bankStatements: boolean;
    proofOfFundsSource: boolean;
  };
}

export interface DimensionResult {
  label: string;
  status: "Green" | "Amber" | "Red";
  note: string;
}

export interface ReadinessResult {
  score: number;
  band: "Just Getting Started" | "Almost There" | "Ready Now";
  dimensions: DimensionResult[];
  requiredCash: number;
  currentCash: number;
  cashGap: number;
  recommendedMonthlySavings: number;
  estimatedReadinessMonths: number;
  downPayment: number;
  feeBuffer: number;
  loanAmount: number;
  projectedEMI: number;
  projectedDBR: number;
  calculatedSavingsCapacity: number;
  ltvCap: number;
  dbrCap: number;
}

export interface RentVsBuyPoint {
  month: number;
  rentPaid: number;
  ownerOutflow: number;
  equity: number;
  propertyValue: number;
  renterNet: number;
  ownerNet: number;
}

export interface HorizonComparison {
  years: number;
  rentPaid: number;
  ownerPaid: number;
  equity: number;
  renterNet: number;
  ownerNet: number;
  netAdvantage: number;
}

export interface RentVsBuyResult {
  points: RentVsBuyPoint[];
  horizons: HorizonComparison[];
  monthlyPaymentAmount: number;
  monthlyOwnershipCost: number;
  monthlyRent: number;
  monthlyDifference: number;
  crossoverMonth: number | null;
  rentAvoidedOverTerm: number;
  equityAtTenYears: number;
}

export interface Property {
  id: string;
  name: string;
  area: string;
  type: "Studio" | "1 Bedroom Apartment" | "2 bedroom Apartment";
  price: number;
  bedrooms: number;
}
