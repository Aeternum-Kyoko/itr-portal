/**
 * Indian Income Tax Calculation Engine
 * Supports AY 2024-25, AY 2025-26, AY 2026-27
 * Both Old and New Tax Regimes
 * 
 * ITR Form Mapping:
 * - ITR-1 (Sahaj): Salary, House Property, Other Sources (income ≤ 50L)
 * - ITR-2: Capital Gains, multiple house properties, no business
 * - ITR-3: Business/Profession income
 * - ITR-4 (Sugam): Presumptive business (Section 44AD/44ADA/44AE)
 * - ITR-5: Firms, LLPs, AOPs
 * - ITR-6: Companies
 * - ITR-7: Trusts, political parties, institutions
 */

import type {
  TaxSlab, SurchargeRule, TaxInput, TaxBreakdown,
  SalaryIncome, HousePropertyIncome, CapitalGain,
} from '../../types';

// ─── Tax Slabs ─────────────────────────────────────────────────────────────

const TAX_SLABS: Record<string, Record<string, TaxSlab[]>> = {
  AY_2025_26: {
    OLD_BELOW_60: [
      { min: 0, max: 250000, rate: 0 },
      { min: 250001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_60_TO_80: [
      { min: 0, max: 300000, rate: 0 },
      { min: 300001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_ABOVE_80: [
      { min: 0, max: 500000, rate: 0 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    NEW: [
      { min: 0, max: 300000, rate: 0 },
      { min: 300001, max: 700000, rate: 5 },
      { min: 700001, max: 1000000, rate: 10 },
      { min: 1000001, max: 1200000, rate: 15 },
      { min: 1200001, max: 1500000, rate: 20 },
      { min: 1500001, max: Infinity, rate: 30 },
    ],
  },
  AY_2024_25: {
    OLD_BELOW_60: [
      { min: 0, max: 250000, rate: 0 },
      { min: 250001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_60_TO_80: [
      { min: 0, max: 300000, rate: 0 },
      { min: 300001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_ABOVE_80: [
      { min: 0, max: 500000, rate: 0 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    NEW: [
      { min: 0, max: 300000, rate: 0 },
      { min: 300001, max: 600000, rate: 5 },
      { min: 600001, max: 900000, rate: 10 },
      { min: 900001, max: 1200000, rate: 15 },
      { min: 1200001, max: 1500000, rate: 20 },
      { min: 1500001, max: Infinity, rate: 30 },
    ],
  },
  AY_2026_27: {
    OLD_BELOW_60: [
      { min: 0, max: 250000, rate: 0 },
      { min: 250001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_60_TO_80: [
      { min: 0, max: 300000, rate: 0 },
      { min: 300001, max: 500000, rate: 5 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    OLD_ABOVE_80: [
      { min: 0, max: 500000, rate: 0 },
      { min: 500001, max: 1000000, rate: 20 },
      { min: 1000001, max: Infinity, rate: 30 },
    ],
    NEW: [
      { min: 0, max: 400000, rate: 0 },
      { min: 400001, max: 800000, rate: 5 },
      { min: 800001, max: 1200000, rate: 10 },
      { min: 1200001, max: 1600000, rate: 15 },
      { min: 1600001, max: 2000000, rate: 20 },
      { min: 2000001, max: 2400000, rate: 25 },
      { min: 2400001, max: Infinity, rate: 30 },
    ],
  },
};

const SURCHARGE_RULES: SurchargeRule[] = [
  { min: 5000000, max: 10000000, rate: 10 },
  { min: 10000001, max: 20000000, rate: 15 },
  { min: 20000001, max: 50000000, rate: 25 },
  { min: 50000001, max: Infinity, rate: 37 },
];

const SURCHARGE_RULES_NEW: SurchargeRule[] = [
  { min: 5000000, max: 10000000, rate: 10 },
  { min: 10000001, max: 20000000, rate: 15 },
  { min: 20000001, max: 50000000, rate: 25 },
  { min: 50000001, max: Infinity, rate: 25 },
];

// ─── ITR Form Definitions ──────────────────────────────────────────────────

export const ITR_FORMS = {
  ITR_1: {
    formType: 'ITR_1',
    title: 'ITR-1 (Sahaj)',
    description: 'For salaried individuals with income up to ₹50 lakh from salary, one house property, and other sources',
    applicableFor: 'Salaried individuals, pensioners with income ≤ ₹50L',
    incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'OTHER_SOURCES'],
    keySchedules: ['Salary', 'House Property', 'Other Sources', 'Deductions'],
    difficulty: 'BEGINNER' as const,
  },
  ITR_2: {
    formType: 'ITR_2',
    title: 'ITR-2',
    description: 'For individuals/HUFs with income from capital gains, multiple house properties, foreign assets',
    applicableFor: 'Individuals/HUFs with capital gains, foreign assets, income > ₹50L',
    incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
    keySchedules: ['Salary', 'House Property (multiple)', 'Capital Gains', 'Other Sources', 'Foreign Assets', 'Deductions'],
    difficulty: 'INTERMEDIATE' as const,
  },
  ITR_3: {
    formType: 'ITR_3',
    title: 'ITR-3',
    description: 'For individuals/HUFs having income from business or profession',
    applicableFor: 'Business owners, professionals, partners in firms',
    incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'BUSINESS', 'OTHER_SOURCES'],
    keySchedules: ['Business/Profession', 'Salary', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions'],
    difficulty: 'ADVANCED' as const,
  },
  ITR_4: {
    formType: 'ITR_4',
    title: 'ITR-4 (Sugam)',
    description: 'For presumptive business income under Sections 44AD/44ADA/44AE',
    applicableFor: 'Small businesses with turnover ≤ ₹2Cr, professionals with receipts ≤ ₹50L',
    incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'BUSINESS', 'OTHER_SOURCES'],
    keySchedules: ['Presumptive Business (44AD/44ADA/44AE)', 'Salary', 'House Property', 'Other Sources', 'Deductions'],
    difficulty: 'INTERMEDIATE' as const,
  },
  ITR_5: {
    formType: 'ITR_5',
    title: 'ITR-5',
    description: 'For firms, LLPs, AOPs, BOIs, and artificial juridical persons',
    applicableFor: 'Firms, LLPs, Associations, Bodies of Individuals',
    incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
    keySchedules: ['Business/Profession', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions', 'Partner Details'],
    difficulty: 'ADVANCED' as const,
  },
  ITR_6: {
    formType: 'ITR_6',
    title: 'ITR-6',
    description: 'For companies (other than companies claiming exemption under Section 11)',
    applicableFor: 'All companies except those claiming Section 11 exemption',
    incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
    keySchedules: ['Business Income', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions', 'MAT Computation'],
    difficulty: 'ADVANCED' as const,
  },
  ITR_7: {
    formType: 'ITR_7',
    title: 'ITR-7',
    description: 'For trusts, political parties, institutions claiming exemption under Section 11/12',
    applicableFor: 'Trusts, political parties, research associations, universities',
    incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
    keySchedules: ['Exempt Income', 'Business/Profession', 'House Property', 'Capital Gains', 'Other Sources', 'Application of Income'],
    difficulty: 'ADVANCED' as const,
  },
} as const;

// ─── Presumptive Taxation Rates ────────────────────────────────────────────

export const PRESUMPTIVE_RATES = {
  SECTION_44AD: {
    rate: 0.08, // 8% of turnover (6% for digital payments)
    digitalRate: 0.06,
    maxTurnover: 20000000, // ₹2 Cr (₹3 Cr if 95% digital receipts)
    enhancedMaxTurnover: 30000000,
  },
  SECTION_44ADA: {
    rate: 0.50, // 50% of gross receipts
    maxReceipts: 50000000, // ₹50L (₹75L if 95% digital receipts)
    enhancedMaxReceipts: 75000000,
  },
  SECTION_44AE: {
    ratePerVehicle: 7500, // ₹7,500 per month per vehicle (goods carriages)
    ratePerVehicleHeavy: 10000, // ₹10,000 for heavy goods vehicle
  },
};

// ─── Helper Functions ──────────────────────────────────────────────────────

function getSlabKey(age: number, regime: string): string {
  if (regime === 'NEW') return 'NEW';
  if (age >= 80) return 'OLD_ABOVE_80';
  if (age >= 60) return 'OLD_60_TO_80';
  return 'OLD_BELOW_60';
}

function calculateTaxOnSlabs(income: number, slabs: TaxSlab[]): number {
  if (income <= 0) return 0;
  let tax = 0;
  for (const slab of slabs) {
    if (income > slab.min - 1) {
      const taxableInSlab = Math.min(income, slab.max === Infinity ? income : slab.max) - (slab.min - 1);
      tax += taxableInSlab * (slab.rate / 100);
    }
  }
  return Math.round(tax);
}

function calculateHRAExemption(salary: SalaryIncome): number {
  const { basicSalary, hra, rentPaid, isMetroCity } = salary;
  if (!rentPaid || rentPaid === 0) return 0;

  const condition1 = hra;
  const condition2 = isMetroCity ? basicSalary * 0.5 : basicSalary * 0.4;
  const condition3 = Math.max(0, rentPaid - basicSalary * 0.1);

  return Math.min(condition1, condition2, condition3);
}

function calculateHousePropertyIncome(hp: HousePropertyIncome): number {
  if (hp.type === 'SELF_OCCUPIED') {
    const interest = Math.min(hp.homeLoanInterest || 0, 200000);
    return -interest;
  }
  const grossRent = hp.annualRent || 0;
  const municipalTax = hp.municipalTax || 0;
  const netRent = grossRent - municipalTax;
  const standardDeduction = netRent * 0.30;
  const interest = hp.homeLoanInterest || 0;
  return netRent - standardDeduction - interest;
}

function holdingMonths(purchaseDate: string, saleDate: string): number {
  const purchase = new Date(purchaseDate);
  const sale = new Date(saleDate);
  return (sale.getFullYear() - purchase.getFullYear()) * 12 + (sale.getMonth() - purchase.getMonth());
}

function categorizeCapitalGain(gain: CapitalGain): { type: 'STCG' | 'LTCG'; isEquity: boolean } {
  const months = holdingMonths(gain.purchaseDate, gain.saleDate);
  const assetLower = gain.assetType.toLowerCase();
  const isEquity = assetLower.includes('equity') || assetLower.includes('stock') || assetLower.includes('share');
  const isDebt = assetLower.includes('debt');

  let ltThreshold = 24;
  if (isEquity) ltThreshold = 12;
  if (isDebt) ltThreshold = 36;

  return { type: months >= ltThreshold ? 'LTCG' : 'STCG', isEquity };
}

function calculateSurcharge(tax: number, income: number, isNewRegime: boolean): number {
  const rules = isNewRegime ? SURCHARGE_RULES_NEW : SURCHARGE_RULES;
  for (const rule of rules.slice().reverse()) {
    if (income > rule.min - 1) {
      return Math.round(tax * (rule.rate / 100));
    }
  }
  return 0;
}

// ─── Presumptive Tax Calculation ───────────────────────────────────────────

export function calculatePresumptiveIncome(
  section: '44AD' | '44ADA' | '44AE',
  turnoverOrReceipts: number,
  isDigitalPayment: boolean = false,
  vehicleCount: number = 0,
  months: number = 12,
  isHeavyVehicle: boolean = false,
): { presumptiveIncome: number; applicableRate: number; isEligible: boolean } {
  if (section === '44AD') {
    const rate = isDigitalPayment ? PRESUMPTIVE_RATES.SECTION_44AD.digitalRate : PRESUMPTIVE_RATES.SECTION_44AD.rate;
    const maxTurnover = isDigitalPayment ? PRESUMPTIVE_RATES.SECTION_44AD.enhancedMaxTurnover : PRESUMPTIVE_RATES.SECTION_44AD.maxTurnover;
    const isEligible = turnoverOrReceipts <= maxTurnover;
    return { presumptiveIncome: Math.round(turnoverOrReceipts * rate), applicableRate: rate, isEligible };
  }
  if (section === '44ADA') {
    const maxReceipts = isDigitalPayment ? PRESUMPTIVE_RATES.SECTION_44ADA.enhancedMaxReceipts : PRESUMPTIVE_RATES.SECTION_44ADA.maxReceipts;
    const isEligible = turnoverOrReceipts <= maxReceipts;
    return { presumptiveIncome: Math.round(turnoverOrReceipts * PRESUMPTIVE_RATES.SECTION_44ADA.rate), applicableRate: PRESUMPTIVE_RATES.SECTION_44ADA.rate, isEligible };
  }
  // 44AE
  const rate = isHeavyVehicle ? PRESUMPTIVE_RATES.SECTION_44AE.ratePerVehicleHeavy : PRESUMPTIVE_RATES.SECTION_44AE.ratePerVehicle;
  return { presumptiveIncome: rate * months * vehicleCount, applicableRate: rate, isEligible: true };
}

// ─── ITR Form Selection Helper ─────────────────────────────────────────────

export function recommendItrForm(profile: {
  hasBusinessIncome: boolean;
  isPresumptive: boolean;
  hasCapitalGains: boolean;
  hasForeignAssets: boolean;
  totalIncome: number;
  isCompany: boolean;
  isFirm: boolean;
  isTrust: boolean;
  multipleHouseProperties: boolean;
}): string {
  if (profile.isTrust) return 'ITR_7';
  if (profile.isCompany) return 'ITR_6';
  if (profile.isFirm) return 'ITR_5';
  if (profile.hasBusinessIncome) {
    if (profile.isPresumptive) return 'ITR_4';
    return 'ITR_3';
  }
  if (profile.hasCapitalGains || profile.hasForeignAssets || profile.multipleHouseProperties) return 'ITR_2';
  return 'ITR_1';
}

// ─── Main Tax Calculation ──────────────────────────────────────────────────

export function calculateTax(input: TaxInput): TaxBreakdown {
  const { assessmentYear, regime, age, salary, houseProperty, capitalGains, otherSources, deductions } = input;
  const isNewRegime = regime === 'NEW';
  const ay = assessmentYear;

  // ── 1. Salary Income ─────────────────────────────────────────────────────
  let grossSalary = 0;
  let hraExemption = 0;
  let ltaExemption = 0;
  const standardDeduction = isNewRegime
    ? (ay === 'AY_2026_27' ? 75000 : 75000)
    : 50000;
  let professionalTax = 0;
  let employerNPSDeduction = 0;
  let netSalaryIncome = 0;

  if (salary) {
    grossSalary = salary.annualCTC;
    if (!isNewRegime) {
      hraExemption = calculateHRAExemption(salary);
    }
    ltaExemption = !isNewRegime ? Math.min(salary.lta || 0, 20000) : 0;
    professionalTax = Math.min(salary.professionalTax || 0, 2500);
    employerNPSDeduction = Math.min(salary.employerNPS || 0, salary.basicSalary * 0.10);

    netSalaryIncome = grossSalary
      - hraExemption
      - ltaExemption
      - standardDeduction
      - professionalTax
      - employerNPSDeduction;

    netSalaryIncome = Math.max(0, netSalaryIncome);
  }

  // ── 2. House Property Income ──────────────────────────────────────────────
  let housePropertyIncome = 0;
  if (houseProperty) {
    housePropertyIncome = calculateHousePropertyIncome(houseProperty);
    if (housePropertyIncome < 0) {
      housePropertyIncome = Math.max(housePropertyIncome, -200000);
    }
  }

  // ── 3. Capital Gains ──────────────────────────────────────────────────────
  let stcgEquity = 0;
  let ltcgEquity = 0;
  let stcgOther = 0;
  let ltcgOther = 0;

  if (capitalGains && capitalGains.length > 0) {
    for (const cg of capitalGains) {
      const gain = cg.salePrice - cg.purchasePrice;
      const { type, isEquity } = categorizeCapitalGain(cg);
      if (type === 'STCG') {
        if (isEquity) stcgEquity += gain;
        else stcgOther += gain;
      } else {
        if (isEquity) ltcgEquity += gain;
        else ltcgOther += gain;
      }
    }
  }

  const ltcgEquityExemption = ay === 'AY_2025_26' || ay === 'AY_2026_27' ? 125000 : 100000;
  const taxableLTCGEquity = Math.max(0, ltcgEquity - ltcgEquityExemption);

  const stcg = stcgEquity + stcgOther;
  const ltcg = ltcgEquity + ltcgOther;
  const ltcgExemption = Math.min(ltcgEquity, ltcgEquityExemption);
  const taxableLTCG = taxableLTCGEquity + ltcgOther;

  // ── 4. Other Sources ──────────────────────────────────────────────────────
  let otherSourcesIncome = 0;
  if (otherSources) {
    otherSourcesIncome = (otherSources.fdInterest || 0)
      + (otherSources.savingsInterest || 0)
      + (otherSources.dividends || 0)
      + (otherSources.other || 0);
  }

  // ── 5. Gross Total Income ─────────────────────────────────────────────────
  const grossTotalIncome = netSalaryIncome
    + housePropertyIncome
    + stcgOther
    + ltcgOther
    + otherSourcesIncome;

  // ── 6. Deductions (Old Regime Only) ──────────────────────────────────────
  let total80C = 0;
  let total80D = 0;
  let total80CCD1B = 0;
  let total80TTA = 0;
  let total80G = 0;
  let total80E = 0;
  let total80EE = 0;
  let total80EEA = 0;
  let total80DD = 0;
  let total80U = 0;
  let total80DDB = 0;
  let total80GG = 0;
  let totalDeductions = 0;

  if (!isNewRegime && deductions) {
    total80C = Math.min(deductions.section80C || 0, 150000);
    total80D = Math.min(deductions.section80D || 0, 100000);
    total80CCD1B = Math.min(deductions.section80CCD1B || 0, 50000);
    total80TTA = age >= 60
      ? Math.min(deductions.section80TTB || 0, 50000)
      : Math.min(deductions.section80TTA || 0, 10000);
    total80G = deductions.section80G || 0;

    // New deductions
    total80E = deductions.section80E || 0; // No limit on education loan interest
    total80EE = Math.min(deductions.section80EE || 0, 50000);
    total80EEA = Math.min(deductions.section80EEA || 0, 150000);
    total80DD = (deductions.section80DD || 0) >= 125000 ? 125000 :
                (deductions.section80DD || 0) >= 75000 ? 75000 : 0;
    total80U = (deductions.section80U || 0) >= 125000 ? 125000 :
               (deductions.section80U || 0) >= 75000 ? 75000 : 0;
    total80DDB = age >= 60
      ? Math.min(deductions.section80DDB || 0, 100000)
      : Math.min(deductions.section80DDB || 0, 40000);
    total80GG = Math.min(deductions.section80GG || 0, 60000);

    totalDeductions = total80C + total80D + total80CCD1B + total80TTA + total80G
      + total80E + total80EE + total80EEA + total80DD + total80U + total80DDB + total80GG;
  }

  // ── 7. Taxable Income ─────────────────────────────────────────────────────
  const taxableNormalIncome = Math.max(0, grossTotalIncome - totalDeductions);

  // ── 8. Tax on Normal Income ───────────────────────────────────────────────
  const slabKey = getSlabKey(age, regime);
  const slabs = TAX_SLABS[ay][slabKey];
  let normalTax = calculateTaxOnSlabs(taxableNormalIncome, slabs);

  // Rebate under Section 87A
  let rebate87A = 0;
  const totalIncomeForRebate = taxableNormalIncome + taxableLTCGEquity + stcgEquity;
  const rebateIncomeLimit = isNewRegime
    ? (ay === 'AY_2026_27' ? 1200000 : 700000)
    : 500000;
  const rebateMaxAmount = isNewRegime
    ? (ay === 'AY_2026_27' ? 60000 : 25000)
    : 12500;

  if (totalIncomeForRebate <= rebateIncomeLimit) {
    rebate87A = Math.min(normalTax, rebateMaxAmount);
  }
  normalTax = Math.max(0, normalTax - rebate87A);

  // ── 9. Special Rate Taxes ─────────────────────────────────────────────────
  const stcgTax = Math.round(stcgEquity * 0.20);
  const ltcgEquityTax = Math.round(taxableLTCGEquity * 0.125);
  const ltcgOtherTax = Math.round(ltcgOther * 0.20);
  const ltcgTax = ltcgEquityTax + ltcgOtherTax;

  const totalTaxBeforeSurcharge = normalTax + stcgTax + ltcgTax;

  // ── 10. Surcharge ─────────────────────────────────────────────────────────
  const totalIncomeForSurcharge = taxableNormalIncome + stcgEquity + taxableLTCG;
  const surcharge = calculateSurcharge(totalTaxBeforeSurcharge, totalIncomeForSurcharge, isNewRegime);

  // ── 11. Cess ──────────────────────────────────────────────────────────────
  const taxAfterSurcharge = totalTaxBeforeSurcharge + surcharge;
  const cess = Math.round(taxAfterSurcharge * 0.04);

  const totalTaxLiability = taxAfterSurcharge + cess;
  const tdsDeducted = salary?.tdsDeducted || 0;
  const netTaxPayable = totalTaxLiability - tdsDeducted;

  return {
    grossSalary,
    hraExemption,
    ltaExemption,
    standardDeduction,
    professionalTax,
    employerNPSDeduction,
    netSalaryIncome,
    housePropertyIncome,
    businessIncome: input.businessIncome?.netProfit || 0,
    presumptiveIncome: 0,
    stcg,
    ltcg,
    ltcgExemption,
    taxableLTCG,
    capitalGainExemptions: 0,
    otherSourcesIncome,
    grossTotalIncome,
    total80C,
    total80D,
    total80CCD1B,
    total80TTA,
    total80G,
    total80E: !isNewRegime ? (deductions?.section80E || 0) : 0,
    total80EE: !isNewRegime ? Math.min(deductions?.section80EE || 0, 50000) : 0,
    total80EEA: !isNewRegime ? Math.min(deductions?.section80EEA || 0, 150000) : 0,
    total80DD: !isNewRegime ? (
      (deductions?.section80DD || 0) >= 125000 ? 125000 :
      (deductions?.section80DD || 0) >= 75000 ? 75000 : 0
    ) : 0,
    total80U: !isNewRegime ? (
      (deductions?.section80U || 0) >= 125000 ? 125000 :
      (deductions?.section80U || 0) >= 75000 ? 75000 : 0
    ) : 0,
    total80DDB: !isNewRegime ? (
      age >= 60 ? Math.min(deductions?.section80DDB || 0, 100000) : Math.min(deductions?.section80DDB || 0, 40000)
    ) : 0,
    total80GG: !isNewRegime ? Math.min(deductions?.section80GG || 0, 60000) : 0,
    totalDeductions,
    lossesSetOff: 0,
    taxableIncome: taxableNormalIncome,
    normalTax,
    stcgTax,
    ltcgTax,
    totalTaxBeforeSurcharge,
    surcharge,
    totalTaxAfterSurcharge: taxAfterSurcharge,
    cess,
    totalTaxLiability,
    tdsDeducted,
    advanceTaxPaid: input.advanceTaxPaid?.totalPaid || 0,
    netTaxPayable,
    rebate87A,
    interest234A: 0,
    interest234B: 0,
    interest234C: 0,
    penalty234F: 0,
    totalInterestAndPenalty: 0,
    finalTaxPayable: netTaxPayable,
    advanceTaxSchedule: [],
    lossesCarriedForward: {
      housePropertyLoss: 0,
      speculativeBusinessLoss: 0,
      nonSpeculativeBusinessLoss: 0,
      stcgLoss: 0,
      ltcgLoss: 0,
      otherSourcesLoss: 0,
    },
  };
}

export function compareRegimes(input: Omit<TaxInput, 'regime'>): {
  old: TaxBreakdown;
  new: TaxBreakdown;
  recommended: 'OLD' | 'NEW';
  savings: number;
} {
  const oldResult = calculateTax({ ...input, regime: 'OLD' });
  const newResult = calculateTax({ ...input, regime: 'NEW' });
  const recommended = oldResult.totalTaxLiability <= newResult.totalTaxLiability ? 'OLD' : 'NEW';
  const savings = Math.abs(oldResult.totalTaxLiability - newResult.totalTaxLiability);
  return { old: oldResult, new: newResult, recommended, savings };
}
