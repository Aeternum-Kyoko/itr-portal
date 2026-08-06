/**
 * Indian Income Tax — Presumptive Taxation Engine
 * Implements:
 * - Section 44AD: Presumptive taxation for small businesses (6%/8% of turnover)
 * - Section 44ADA: Presumptive taxation for professionals (50% of gross receipts)
 * - Section 44AE: Presumptive taxation for transport vehicles (per vehicle per month)
 *
 * References:
 * - Income Tax Act, 1961, Sections 44AD, 44ADA, 44AE
 * - Finance Act amendments
 * - ITR-4 (Sugam) instructions
 */

import type { BusinessIncome } from '../../types';

/**
 * Section 44AD: Presumptive taxation for eligible businesses
 * - Turnover ≤ ₹2 crore (AY 2024-25) / ₹3 crore (AY 2025-26 onwards, if cash receipts ≤ 5%)
 * - Presumptive income = 8% of turnover (or 6% for digital receipts)
 * - No further deduction for business expenses allowed
 * - Section 32 (depreciation) not available separately
 *
 * @param grossReceipts - Total turnover/gross receipts
 * @param digitalReceipts - Amount received through digital modes
 * @param assessmentYear - AY string
 * @returns Presumptive income under 44AD
 */
export function calculate44AD(
  grossReceipts: number,
  digitalReceipts: number,
  assessmentYear: string,
): {
  presumptiveIncome: number;
  digitalPortion: number;
  cashPortion: number;
  rate: { digital: number; cash: number };
  isEligible: boolean;
  turnoverLimit: number;
} {
  // Turnover limits
  const turnoverLimit = assessmentYear === 'AY_2024_25' ? 2000000 : 3000000;
  const isEligible = grossReceipts <= turnoverLimit;

  // Rates: 6% for digital, 8% for cash receipts
  const digitalRate = 6;
  const cashRate = 8;

  const cashReceipts = Math.max(0, grossReceipts - digitalReceipts);

  const incomeFromDigital = Math.round(digitalReceipts * digitalRate / 100);
  const incomeFromCash = Math.round(cashReceipts * cashRate / 100);
  const presumptiveIncome = incomeFromDigital + incomeFromCash;

  return {
    presumptiveIncome,
    digitalPortion: incomeFromDigital,
    cashPortion: incomeFromCash,
    rate: { digital: digitalRate, cash: cashRate },
    isEligible,
    turnoverLimit,
  };
}

/**
 * Section 44ADA: Presumptive taxation for professionals
 * - Gross receipts ≤ ₹50 lakh (AY 2024-25) / ₹75 lakh (AY 2025-26 if digital ≥ 95%)
 * - Presumptive income = 50% of gross receipts
 * - Applicable to: Legal, medical, engineering, architectural, accounting,
 *   technical consultancy, interior decoration, other notified professions
 *
 * @param grossReceipts - Total professional receipts
 * @param assessmentYear - AY string
 * @returns Presumptive income under 44ADA
 */
export function calculate44ADA(
  grossReceipts: number,
  assessmentYear: string,
): {
  presumptiveIncome: number;
  rate: number;
  isEligible: boolean;
  receiptLimit: number;
} {
  const receiptLimit = assessmentYear === 'AY_2024_25' ? 5000000 : 7500000;
  const isEligible = grossReceipts <= receiptLimit;
  const rate = 50;

  const presumptiveIncome = Math.round(grossReceipts * rate / 100);

  return {
    presumptiveIncome,
    rate,
    isEligible,
    receiptLimit,
  };
}

/**
 * Section 44AE: Presumptive taxation for goods transport vehicles
 * - Applicable to vehicles with gross vehicle weight ≥ 12 tonnes
 * - Presumptive income = ₹1,000 per vehicle per month (for heavy goods vehicles)
 * - For vehicles < 12 tonnes: ₹7,500 per vehicle per month (if ≤ 10 goods vehicles)
 *
 * @param vehicleCount - Number of heavy goods vehicles (≥ 12 tonnes)
 * @param monthsOperated - Number of months vehicles were owned in the FY
 * @returns Presumptive income under 44AE
 */
export function calculate44AE(
  vehicleCount: number,
  monthsOperated: number = 12,
): {
  presumptiveIncome: number;
  perVehiclePerMonth: number;
  totalVehicleMonths: number;
} {
  const perVehiclePerMonth = 1000; // ₹1,000 per vehicle per month for heavy vehicles
  const totalVehicleMonths = vehicleCount * Math.min(monthsOperated, 12);
  const presumptiveIncome = totalVehicleMonths * perVehiclePerMonth;

  return {
    presumptiveIncome,
    perVehiclePerMonth,
    totalVehicleMonths,
  };
}

/**
 * Main dispatcher for presumptive taxation
 */
export function calculatePresumptiveIncome(
  business: BusinessIncome,
  assessmentYear: string,
): {
  income: number;
  section: string;
  details: ReturnType<typeof calculate44AD> | ReturnType<typeof calculate44ADA> | ReturnType<typeof calculate44AE> | null;
} {
  switch (business.type) {
    case 'PRESUMPTIVE_44AD':
      const result44AD = calculate44AD(
        business.grossReceipts || 0,
        business.grossReceipts || 0, // Assume all digital if not specified
        assessmentYear,
      );
      return {
        income: result44AD.presumptiveIncome,
        section: '44AD',
        details: result44AD,
      };

    case 'PRESUMPTIVE_44ADA':
      const result44ADA = calculate44ADA(
        business.professionReceipts || 0,
        assessmentYear,
      );
      return {
        income: result44ADA.presumptiveIncome,
        section: '44ADA',
        details: result44ADA,
      };

    case 'PRESUMPTIVE_44AE':
      const result44AE = calculate44AE(
        business.vehicleCount || 0,
      );
      return {
        income: result44AE.presumptiveIncome,
        section: '44AE',
        details: result44AE,
      };

    case 'REGULAR':
      return {
        income: business.netProfit || 0,
        section: 'Regular P&L',
        details: null,
      };

    default:
      return { income: 0, section: 'N/A', details: null };
  }
}

/**
 * Check 44AD eligibility criteria
 */
export function check44ADEligibility(
  grossReceipts: number,
  assessmentYear: string,
  isResidentIndividual: boolean = true,
  hasSpeculativeBusiness: boolean = false,
): {
  eligible: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const limit = assessmentYear === 'AY_2024_25' ? 2000000 : 3000000;

  if (!isResidentIndividual) {
    reasons.push('44AD is available only to resident individuals, HUFs, and partnerships (not LLPs/companies)');
  }
  if (grossReceipts > limit) {
    reasons.push(`Turnover exceeds limit of ₹${limit.toLocaleString('en-IN')}`);
  }
  if (hasSpeculativeBusiness) {
    reasons.push('44AD is not applicable to speculative business');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
