/**
 * Indian Income Tax Calculation Engine
 * Supports AY 2024-25 and AY 2025-26
 * Both Old and New Tax Regimes
 */

export interface TaxSlab {
  min: number;
  max: number;
  rate: number;
}

export interface SurchargeRule {
  min: number;
  max: number;
  rate: number;
}

export interface SalaryIncome {
  annualCTC: number;
  basicSalary: number;
  hra: number;
  specialAllowance: number;
  bonus: number;
  lta: number;
  employerNPS: number;
  epfContribution: number;
  professionalTax: number;
  tdsDeducted: number;
  rentPaid: number;
  isMetroCity: boolean;
}

export interface HousePropertyIncome {
  type: 'SELF_OCCUPIED' | 'LET_OUT';
  annualRent?: number;
  municipalTax?: number;
  homeLoanInterest?: number;
}

export interface CapitalGain {
  assetType: string;
  purchasePrice: number;
  salePrice: number;
  purchaseDate: string;
  saleDate: string;
  type: 'STCG' | 'LTCG';
}

export interface OtherSourcesIncome {
  fdInterest?: number;
  savingsInterest?: number;
  dividends?: number;
  other?: number;
}

export interface Deductions {
  section80C?: number;
  section80D?: number;
  section80CCD1B?: number;
  section80TTA?: number;
  section80TTB?: number;
  section80G?: number;
  section80E?: number;
  hraExemption?: number;
  ltaExemption?: number;
  employerNPSExemption?: number;
}

export interface TaxInput {
  assessmentYear: 'AY_2024_25' | 'AY_2025_26';
  regime: 'OLD' | 'NEW';
  age: number;
  salary?: SalaryIncome;
  houseProperty?: HousePropertyIncome;
  capitalGains?: CapitalGain[];
  otherSources?: OtherSourcesIncome;
  deductions?: Deductions;
}

export interface TaxBreakdown {
  // Income heads
  grossSalary: number;
  hraExemption: number;
  ltaExemption: number;
  standardDeduction: number;
  professionalTax: number;
  employerNPSDeduction: number;
  netSalaryIncome: number;
  housePropertyIncome: number;
  stcg: number;
  ltcg: number;
  ltcgExemption: number;
  taxableLTCG: number;
  otherSourcesIncome: number;
  grossTotalIncome: number;

  // Deductions (Old Regime)
  total80C: number;
  total80D: number;
  total80CCD1B: number;
  total80TTA: number;
  total80G: number;
  totalDeductions: number;

  // Tax computation
  taxableIncome: number;
  normalTax: number;
  stcgTax: number;
  ltcgTax: number;
  totalTaxBeforeSurcharge: number;
  surcharge: number;
  totalTaxAfterSurcharge: number;
  cess: number;
  totalTaxLiability: number;
  tdsDeducted: number;
  netTaxPayable: number;

  // Rebate
  rebate87A: number;
}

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
};

const SURCHARGE_RULES: SurchargeRule[] = [
  { min: 5000000, max: 10000000, rate: 10 },
  { min: 10000001, max: 20000000, rate: 15 },
  { min: 20000001, max: 50000000, rate: 25 },
  { min: 50000001, max: Infinity, rate: 37 },
];

// New regime surcharge capped at 25%
const SURCHARGE_RULES_NEW: SurchargeRule[] = [
  { min: 5000000, max: 10000000, rate: 10 },
  { min: 10000001, max: 20000000, rate: 15 },
  { min: 20000001, max: 50000000, rate: 25 },
  { min: 50000001, max: Infinity, rate: 25 },
];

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
  // Let-out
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

  let ltThreshold = 24; // default months for LTCG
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

// ─── Main Tax Calculation ──────────────────────────────────────────────────

export function calculateTax(input: TaxInput): TaxBreakdown {
  const { assessmentYear, regime, age, salary, houseProperty, capitalGains, otherSources, deductions } = input;
  const isNewRegime = regime === 'NEW';
  const ay = assessmentYear;

  // ── 1. Salary Income ─────────────────────────────────────────────────────
  let grossSalary = 0;
  let hraExemption = 0;
  let ltaExemption = 0;
  const standardDeduction = isNewRegime ? 75000 : 50000;
  let professionalTax = 0;
  let employerNPSDeduction = 0;
  let netSalaryIncome = 0;

  if (salary) {
    grossSalary = salary.annualCTC;
    // HRA exemption (not in new regime)
    if (!isNewRegime) {
      hraExemption = calculateHRAExemption(salary);
    }
    // LTA - simple exemption (max actual LTA, old regime only)
    ltaExemption = !isNewRegime ? Math.min(salary.lta || 0, 20000) : 0;
    professionalTax = Math.min(salary.professionalTax || 0, 2500);
    // Employer NPS 80CCD(2) - available in both regimes (up to 10% of basic)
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
    // Loss set-off cap: ₹2L for self-occupied
    if (housePropertyIncome < 0) {
      housePropertyIncome = Math.max(housePropertyIncome, -200000);
    }
  }

  // ── 3. Capital Gains ──────────────────────────────────────────────────────
  let stcgEquity = 0; // taxed at 20% (111A) post Budget 2024
  let ltcgEquity = 0; // taxed at 12.5% (112A) after ₹1.25L exemption
  let stcgOther = 0;  // taxed at slab rate
  let ltcgOther = 0;  // taxed at 20% with indexation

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

  // LTCG equity exemption: ₹1.25 lakh (AY 2025-26), ₹1 lakh (AY 2024-25)
  const ltcgEquityExemption = ay === 'AY_2025_26' ? 125000 : 100000;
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
  // Capital gains are taxed separately; add other-rate gains to normal income
  const grossTotalIncome = netSalaryIncome
    + housePropertyIncome
    + stcgOther       // taxed at slab
    + ltcgOther       // taxed at 20% (added here for slab calculation base)
    + otherSourcesIncome;

  // ── 6. Deductions (Old Regime Only) ──────────────────────────────────────
  let total80C = 0;
  let total80D = 0;
  let total80CCD1B = 0;
  let total80TTA = 0;
  let total80G = 0;
  let totalDeductions = 0;

  if (!isNewRegime && deductions) {
    total80C = Math.min(deductions.section80C || 0, 150000);
    total80D = Math.min(deductions.section80D || 0, 100000);
    total80CCD1B = Math.min(deductions.section80CCD1B || 0, 50000);
    total80TTA = age >= 60
      ? Math.min(deductions.section80TTB || 0, 50000)
      : Math.min(deductions.section80TTA || 0, 10000);
    total80G = deductions.section80G || 0;

    totalDeductions = total80C + total80D + total80CCD1B + total80TTA + total80G;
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
  if (regime === 'OLD' && totalIncomeForRebate <= 500000) {
    rebate87A = Math.min(normalTax, 12500);
  } else if (regime === 'NEW' && totalIncomeForRebate <= 700000) {
    rebate87A = Math.min(normalTax, 25000);
  }
  normalTax = Math.max(0, normalTax - rebate87A);

  // ── 9. Special Rate Taxes ─────────────────────────────────────────────────
  // STCG on equity: 20% (post Budget 2024)
  const stcgTax = Math.round(stcgEquity * 0.20);
  // LTCG on equity: 12.5% (post Budget 2024)
  const ltcgEquityTax = Math.round(taxableLTCGEquity * 0.125);
  // LTCG on other assets: 20%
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
    stcg,
    ltcg,
    ltcgExemption,
    taxableLTCG,
    otherSourcesIncome,
    grossTotalIncome,
    total80C,
    total80D,
    total80CCD1B,
    total80TTA,
    total80G,
    totalDeductions,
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
    netTaxPayable,
    rebate87A,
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
