/**
 * Indian Income Tax Compliance Engine
 * Implements:
 * - Section 234A: Interest for late filing of return
 * - Section 234B: Interest for default in payment of advance tax
 * - Section 234C: Interest for deferment of advance tax installments
 * - Section 234F: Fee/penalty for late filing of return
 * - Advance tax installment schedule (15%/30%/60%/100%)
 *
 * References:
 * - Income Tax Act, 1961
 * - Rule 119A: Mode of computation of interest
 * - CBDT circulars on interest calculation
 */

import type { AdvanceTaxInstallment } from '../../types';

const INTEREST_RATE = 1; // 1% per month or part thereof
const INTEREST_RATE_234C = 1; // 1% per month on shortfall

/**
 * Calculate interest under Section 234A (late filing of return)
 * @param taxLiability - Total tax liability after TDS/TCS
 * @param filingDate - Actual date of filing return
 * @param dueDate - Due date for filing return (e.g., 31-Jul for non-audit cases)
 * @returns Interest amount under §234A
 */
export function calculateInterest234A(
  unpaidTax: number,
  filingDate: string,
  dueDate: string,
): number {
  if (unpaidTax <= 0) return 0;

  const due = new Date(dueDate);
  const filed = new Date(filingDate);

  if (filed <= due) return 0;

  // Calculate months of delay (any part of a month counts as full month)
  let months = 0;
  const temp = new Date(due);
  while (temp < filed) {
    months++;
    temp.setMonth(temp.getMonth() + 1);
  }

  // Interest = 1% per month on unpaid tax
  return Math.round(unpaidTax * INTEREST_RATE * months / 100);
}

/**
 * Calculate interest under Section 234B (default in advance tax payment)
 * Applies if advance tax paid < 90% of assessed tax
 * @param assessedTax - Total tax liability (before TDS)
 * @param advanceTaxPaid - Total advance tax paid
 * @param tdsDeducted - TDS/TCS deducted
 * @param firstInstallmentDue - Due date of first installment (15-Jun)
 * @param filingDate - Date of filing return
 * @returns Interest amount under §234B
 */
export function calculateInterest234B(
  assessedTax: number,
  advanceTaxPaid: number,
  tdsDeducted: number,
  filingDate: string,
): number {
  // Assessed tax = total tax - TDS
  const assessedTaxAfterTDS = Math.max(0, assessedTax - tdsDeducted);

  // 234B applies only if advance tax shortfall > 90% threshold
  const requiredAdvanceTax = assessedTaxAfterTDS * 0.9;
  if (advanceTaxPaid >= requiredAdvanceTax) return 0;

  const shortfall = assessedTaxAfterTDS - advanceTaxPaid;
  if (shortfall <= 0) return 0;

  // Interest runs from 1st April of AY to date of filing
  // For AY 2025-26, that's 1-Apr-2025
  const filingYear = new Date(filingDate).getFullYear();
  const ayStart = new Date(filingYear, 3, 1); // April 1st

  const filed = new Date(filingDate);
  if (filed < ayStart) return 0;

  // Calculate months from April 1 to filing date
  let months = 0;
  const temp = new Date(ayStart);
  while (temp < filed) {
    months++;
    temp.setMonth(temp.getMonth() + 1);
  }
  if (months === 0) months = 1;

  return Math.round(shortfall * INTEREST_RATE * months / 100);
}

/**
 * Calculate interest under Section 234C (deferment of advance tax installments)
 * Interest is 1% per month on the shortfall for each installment
 * @param assessedTax - Total tax liability
 * @param tdsDeducted - TDS/TCS deducted
 * @param installmentsPaid - Array of 4 amounts paid per installment
 * @param assessmentYear - AY string like 'AY_2025_26'
 * @returns { installments: AdvanceTaxInstallment[], totalInterest: number }
 */
export function calculateInterest234C(
  assessedTax: number,
  tdsDeducted: number,
  installmentsPaid: number[],
  assessmentYear: string,
): { installments: AdvanceTaxInstallment[]; totalInterest: number } {
  const assessedTaxAfterTDS = Math.max(0, assessedTax - tdsDeducted);

  // Installment percentages: 15%, 30%, 60%, 100% (cumulative)
  const percentages = [15, 30, 60, 100];
  const dueDates = getAdvanceTaxDueDates(assessmentYear);
  const monthNames = ['Jun', 'Sep', 'Dec', 'Mar'];

  const installments: AdvanceTaxInstallment[] = [];
  let totalInterest = 0;

  for (let i = 0; i < 4; i++) {
    const cumulativeAmount = Math.round(assessedTaxAfterTDS * percentages[i] / 100);
    const installmentAmount = i === 0
      ? cumulativeAmount
      : cumulativeAmount - Math.round(assessedTaxAfterTDS * percentages[i - 1] / 100);
    const paid = installmentsPaid[i] || 0;
    const shortfall = Math.max(0, cumulativeAmount - (installmentsPaid.slice(0, i + 1).reduce((a, b) => a + b, 0)));

    // 234C interest: 1% per month on shortfall for 3 months
    // (for first 3 installments); for last installment, 1% for 1 month
    const interestMonths = i < 3 ? 3 : 1;
    const interest = Math.round(shortfall * INTEREST_RATE_234C * interestMonths / 100);

    totalInterest += interest;

    installments.push({
      dueDate: dueDates[i],
      percentage: percentages[i],
      amount: installmentAmount,
      cumulativeAmount,
      paid,
      shortfall,
      interest234C: interest,
    });
  }

  return { installments, totalInterest };
}

/**
 * Calculate penalty under Section 234F (late filing fee)
 * - If filed before 31-Dec: ₹5,000
 * - If filed after 31-Dec: ₹10,000
 * - No penalty if total income ≤ ₹5,00,000 (then ₹1,000)
 * @param filingDate - Actual date of filing
 * @param dueDate - Original due date (31-Jul typically)
 * @param totalIncome - Gross total income
 * @returns Penalty amount
 */
export function calculatePenalty234F(
  filingDate: string,
  dueDate: string,
  totalIncome: number,
): number {
  const filed = new Date(filingDate);
  const due = new Date(dueDate);

  if (filed <= due) return 0;

  // Small income exemption
  if (totalIncome <= 500000) return 1000;

  // Determine if filed before or after 31-Dec of the AY
  const dueYear = due.getFullYear();
  const dec31 = new Date(dueYear, 11, 31);

  if (filed <= dec31) return 5000;
  return 10000;
}

/**
 * Get advance tax due dates for a given assessment year
 * @param assessmentYear - e.g., 'AY_2025_26'
 * @returns Array of 4 due dates
 */
function getAdvanceTaxDueDates(assessmentYear: string): string[] {
  // Extract the second year from AY_2025_26 → 2026
  const match = assessmentYear.match(/AY_\d{4}_(\d{2})/);
  const yearSuffix = match ? match[1] : '26';
  const year = 2000 + parseInt(yearSuffix);

  return [
    `${year}-06-15`,  // 15% by 15th June
    `${year}-09-15`,  // 30% by 15th September
    `${year}-12-15`,  // 60% by 15th December
    `${year}-03-15`,  // 100% by 15th March
  ];
}

/**
 * Generate advance tax installment schedule
 * @param estimatedTax - Estimated total tax for the year
 * @param tdsDeducted - Expected TDS
 * @param assessmentYear - AY string
 * @returns Array of installments with amounts
 */
export function generateAdvanceTaxSchedule(
  estimatedTax: number,
  tdsDeducted: number,
  assessmentYear: string,
): AdvanceTaxInstallment[] {
  const netTax = Math.max(0, estimatedTax - tdsDeducted);
  const percentages = [15, 30, 60, 100];
  const dueDates = getAdvanceTaxDueDates(assessmentYear);

  return percentages.map((pct, i) => {
    const cumulativeAmount = Math.round(netTax * pct / 100);
    const amount = i === 0
      ? cumulativeAmount
      : cumulativeAmount - Math.round(netTax * percentages[i - 1] / 100);

    return {
      dueDate: dueDates[i],
      percentage: pct,
      amount,
      cumulativeAmount,
      paid: 0,
      shortfall: 0,
      interest234C: 0,
    };
  });
}

/**
 * Check if advance tax is applicable
 * Advance tax is mandatory if tax liability after TDS ≥ ₹10,000
 * @param estimatedTax - Total estimated tax
 * @param tdsDeducted - TDS deducted
 * @returns Whether advance tax is required
 */
export function isAdvanceTaxApplicable(estimatedTax: number, tdsDeducted: number): boolean {
  return Math.max(0, estimatedTax - tdsDeducted) >= 10000;
}
