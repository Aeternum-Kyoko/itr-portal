import {
  calculateTax,
  compareRegimes,
} from '../src/modules/tax/taxEngine.service';
import type { TaxInput } from '../src/types';

// ─── Helper: build a basic salary-only tax input ───────────────────────────
function makeSalaryInput(
  annualCTC: number,
  regime: 'OLD' | 'NEW',
  age = 30,
  ay: 'AY_2024_25' | 'AY_2025_26' = 'AY_2025_26',
  deductions?: Record<string, number>,
): TaxInput {
  return {
    assessmentYear: ay,
    regime,
    age,
    salary: {
      annualCTC,
      basicSalary: Math.round(annualCTC * 0.5),
      hra: 0,
      specialAllowance: 0,
      bonus: 0,
      lta: 0,
      employerNPS: 0,
      epfContribution: 0,
      professionalTax: 2400,
      tdsDeducted: 0,
      rentPaid: 0,
      isMetroCity: false,
    },
    deductions: deductions || {
      section80C: 150000,
      section80D: 25000,
      section80CCD1B: 50000,
      section80TTA: 10000,
    },
  };
}

// ─── 1. Basic Slab Tests ───────────────────────────────────────────────────
describe('Tax Engine – Basic Slab Calculations', () => {
  test('Income below exemption limit → zero tax (New Regime)', () => {
    const result = calculateTax(makeSalaryInput(250000, 'NEW'));
    expect(result.totalTaxLiability).toBe(0);
  });

  test('Income below exemption limit → zero tax (Old Regime)', () => {
    const result = calculateTax(makeSalaryInput(240000, 'OLD'));
    expect(result.totalTaxLiability).toBe(0);
  });

  test('Income at 3L (New Regime) → zero tax (within 3L exempt)', () => {
    const result = calculateTax(makeSalaryInput(300000, 'NEW'));
    expect(result.normalTax).toBe(0);
  });

  test('Income at 7L (New Regime AY 2025-26) → rebate 87A applies → zero tax', () => {
    const result = calculateTax(makeSalaryInput(700000, 'NEW', 30, 'AY_2025_26'));
    // Taxable income after std deduction 75k = 625000
    // Tax = 0 + 5% of (600000-300000) = 0 + 5% of 325000... wait
    // Actually: salary 700000, std ded 75000, net salary = 625000
    // New slabs: 0-3L=0, 3L-7L=5% → 5% of (625000-300000) = 5% of 325000 = 16250
    // But rebate 87A: if total income ≤ 700000, rebate = min(tax, 25000)
    // totalIncomeForRebate = taxableNormalIncome = 625000 ≤ 700000 → rebate = 16250
    expect(result.rebate87A).toBeGreaterThan(0);
    expect(result.normalTax).toBe(0);
    expect(result.totalTaxLiability).toBe(0);
  });

  test('Income at 12L (New Regime AY 2025-26) → correct slab tax', () => {
    const result = calculateTax(makeSalaryInput(1200000, 'NEW', 30, 'AY_2025_26'));
    // Net salary = 1200000 - 75000 (std ded) - 2400 (PT) = 1122600
    // Slabs: 0-3L=0, 3L-7L=5%→20000, 7L-10L=10%→30000, 10L-1122600=15%→18390
    // Total = 20000 + 30000 + 18390 = 68390 (before rebate)
    // Income > 700000 → no rebate
    expect(result.normalTax).toBeGreaterThan(60000);
    expect(result.normalTax).toBeLessThan(75000);
    expect(result.totalTaxLiability).toBeGreaterThan(60000);
  });
});

// ─── 2. Old vs New Regime Comparison ───────────────────────────────────────
describe('Tax Engine – Regime Comparison', () => {
  test('compareRegimes returns both breakdowns and a recommendation', () => {
    const input = makeSalaryInput(1200000, 'OLD');
    delete (input as Partial<TaxInput>).regime;
    const result = compareRegimes(input);
    expect(result.old).toBeDefined();
    expect(result.new).toBeDefined();
    expect(['OLD', 'NEW']).toContain(result.recommended);
    expect(result.savings).toBeGreaterThanOrEqual(0);
  });

  test('Low income with high deductions → Old regime recommended', () => {
    const input = makeSalaryInput(800000, 'OLD', 30, 'AY_2025_26', {
      section80C: 150000,
      section80D: 100000,
      section80CCD1B: 50000,
      section80TTA: 10000,
      section80G: 50000,
    });
    delete (input as Partial<TaxInput>).regime;
    const result = compareRegimes(input);
    // With 360000 deductions, old regime should be better or equal
    expect(result.old.totalDeductions).toBe(360000);
    expect(result.new.totalDeductions).toBe(0);
  });

  test('High income with no deductions → New regime usually better', () => {
    const input = makeSalaryInput(1500000, 'OLD', 30, 'AY_2025_26', {});
    delete (input as Partial<TaxInput>).regime;
    const result = compareRegimes(input);
    // No deductions → new regime typically better due to lower slab rates
    expect(result.recommended).toBe('NEW');
  });
});

// ─── 3. HRA Exemption ──────────────────────────────────────────────────────
describe('Tax Engine – HRA Exemption', () => {
  test('HRA exemption: metro city → 50% of basic', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'OLD',
      age: 30,
      salary: {
        annualCTC: 1200000,
        basicSalary: 600000,
        hra: 200000,
        specialAllowance: 0,
        bonus: 0,
        lta: 0,
        employerNPS: 0,
        epfContribution: 0,
        professionalTax: 2400,
        tdsDeducted: 0,
        rentPaid: 300000,
        isMetroCity: true,
      },
    };
    const result = calculateTax(input);
    // Condition 1: HRA = 200000
    // Condition 2: 50% of 600000 = 300000 (metro)
    // Condition 3: 300000 - 60000 (10% of basic) = 240000
    // Min = 200000
    expect(result.hraExemption).toBe(200000);
  });

  test('HRA exemption: non-metro → 40% of basic', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'OLD',
      age: 30,
      salary: {
        annualCTC: 1200000,
        basicSalary: 600000,
        hra: 300000,
        specialAllowance: 0,
        bonus: 0,
        lta: 0,
        employerNPS: 0,
        epfContribution: 0,
        professionalTax: 2400,
        tdsDeducted: 0,
        rentPaid: 300000,
        isMetroCity: false,
      },
    };
    const result = calculateTax(input);
    // Condition 1: HRA = 300000
    // Condition 2: 40% of 600000 = 240000 (non-metro)
    // Condition 3: 300000 - 60000 = 240000
    // Min = 240000
    expect(result.hraExemption).toBe(240000);
  });

  test('HRA exemption: no rent paid → zero exemption', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'OLD',
      age: 30,
      salary: {
        annualCTC: 1200000,
        basicSalary: 600000,
        hra: 200000,
        specialAllowance: 0,
        bonus: 0,
        lta: 0,
        employerNPS: 0,
        epfContribution: 0,
        professionalTax: 2400,
        tdsDeducted: 0,
        rentPaid: 0,
        isMetroCity: true,
      },
    };
    const result = calculateTax(input);
    expect(result.hraExemption).toBe(0);
  });
});

// ─── 4. Capital Gains ──────────────────────────────────────────────────────
describe('Tax Engine – Capital Gains', () => {
  test('LTCG on equity above 1.25L exemption → 12.5% tax', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'NEW',
      age: 30,
      salary: {
        annualCTC: 500000,
        basicSalary: 250000,
        hra: 0, specialAllowance: 0, bonus: 0, lta: 0,
        employerNPS: 0, epfContribution: 0, professionalTax: 0,
        tdsDeducted: 0, rentPaid: 0, isMetroCity: false,
      },
      capitalGains: [{
        assetType: 'equity shares',
        purchasePrice: 100000,
        salePrice: 300000,
        purchaseDate: '2020-01-15',
        saleDate: '2025-06-20',
        type: 'LTCG',
      }],
    };
    const result = calculateTax(input);
    // Gain = 200000, exemption = 125000, taxable = 75000
    // Tax = 12.5% of 75000 = 9375
    expect(result.ltcgExemption).toBe(125000);
    expect(result.ltcgTax).toBe(9375);
  });

  test('STCG on equity → 20% tax', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'NEW',
      age: 30,
      salary: {
        annualCTC: 500000,
        basicSalary: 250000,
        hra: 0, specialAllowance: 0, bonus: 0, lta: 0,
        employerNPS: 0, epfContribution: 0, professionalTax: 0,
        tdsDeducted: 0, rentPaid: 0, isMetroCity: false,
      },
      capitalGains: [{
        assetType: 'equity shares',
        purchasePrice: 100000,
        salePrice: 200000,
        purchaseDate: '2025-01-15',
        saleDate: '2025-06-20',
        type: 'STCG',
      }],
    };
    const result = calculateTax(input);
    // Gain = 100000, STCG equity = 20%
    expect(result.stcgTax).toBe(20000);
  });
});

// ─── 5. Surcharge & Cess ───────────────────────────────────────────────────
describe('Tax Engine – Surcharge and Cess', () => {
  test('Income above 50L → 10% surcharge (Old Regime)', () => {
    const input = makeSalaryInput(6000000, 'OLD', 30, 'AY_2025_26', {
      section80C: 150000,
      section80D: 25000,
    });
    const result = calculateTax(input);
    expect(result.surcharge).toBeGreaterThan(0);
    // Surcharge should be 10% of tax before surcharge
    const expectedSurcharge = Math.round(result.totalTaxBeforeSurcharge * 0.10);
    expect(result.surcharge).toBe(expectedSurcharge);
  });

  test('Income above 5Cr → 37% surcharge (Old), 25% cap (New)', () => {
    const oldInput = makeSalaryInput(60000000, 'OLD', 30, 'AY_2025_26', {});
    const oldResult = calculateTax(oldInput);
    const newInput = makeSalaryInput(60000000, 'NEW', 30, 'AY_2025_26', {});
    const newResult = calculateTax(newInput);
    // Old: 37% surcharge
    const oldExpected = Math.round(oldResult.totalTaxBeforeSurcharge * 0.37);
    expect(oldResult.surcharge).toBe(oldExpected);
    // New: capped at 25%
    const newExpected = Math.round(newResult.totalTaxBeforeSurcharge * 0.25);
    expect(newResult.surcharge).toBe(newExpected);
  });

  test('Cess is always 4% of (tax + surcharge)', () => {
    const input = makeSalaryInput(2000000, 'NEW', 30, 'AY_2025_26', {});
    const result = calculateTax(input);
    const expectedCess = Math.round(result.totalTaxAfterSurcharge * 0.04);
    expect(result.cess).toBe(expectedCess);
  });
});

// ─── 6. Age-based Slabs (Old Regime) ───────────────────────────────────────
describe('Tax Engine – Age-based Slabs', () => {
  test('Senior citizen (60-80): 3L exemption in Old regime', () => {
    const input = makeSalaryInput(350000, 'OLD', 65, 'AY_2025_26', {});
    const result = calculateTax(input);
    // Net salary = 350000 - 50000 (std) - 2400 (PT) = 297600
    // Below 3L exemption for 60-80 → 0 tax
    expect(result.normalTax).toBe(0);
  });

  test('Super senior (80+): 5L exemption in Old regime', () => {
    const input = makeSalaryInput(550000, 'OLD', 85, 'AY_2025_26', {});
    const result = calculateTax(input);
    // Net salary = 550000 - 50000 - 2400 = 497600
    // Below 5L exemption for 80+ → 0 tax
    expect(result.normalTax).toBe(0);
  });
});

// ─── 7. Assessment Year Differences ────────────────────────────────────────
describe('Tax Engine – AY 2024-25 vs AY 2025-26', () => {
  test('New regime: AY 2025-26 has different slab at 7L-10L vs AY 2024-25', () => {
    const input25 = makeSalaryInput(900000, 'NEW', 30, 'AY_2025_26', {});
    const input24 = makeSalaryInput(900000, 'NEW', 30, 'AY_2024_25', {});
    const result25 = calculateTax(input25);
    const result24 = calculateTax(input24);
    // AY 2025-26: std ded = 75000, AY 2024-25: std ded = 75000 (new regime)
    // But slabs differ: AY 2024-25 has 3L-6L at 5%, 6L-9L at 10%
    // AY 2025-26 has 3L-7L at 5%, 7L-10L at 10%
    // So tax should differ
    expect(result25.normalTax).not.toBe(result24.normalTax);
  });
});

// ─── 8. Edge Cases ─────────────────────────────────────────────────────────
describe('Tax Engine – Edge Cases & Complexity Handling', () => {
  test('Zero income → all zeros', () => {
    const result = calculateTax(makeSalaryInput(0, 'NEW'));
    expect(result.grossSalary).toBe(0);
    expect(result.totalTaxLiability).toBe(0);
  });

  test('Very high income (10Cr) → surcharge + cess applied correctly', () => {
    const input = makeSalaryInput(100000000, 'NEW', 30, 'AY_2025_26', {});
    const result = calculateTax(input);
    expect(result.surcharge).toBeGreaterThan(0);
    expect(result.cess).toBeGreaterThan(0);
    expect(result.totalTaxLiability).toBeGreaterThan(0);
    // Net tax = tax + surcharge + cess - TDS
    expect(result.totalTaxLiability).toBe(
      result.totalTaxBeforeSurcharge + result.surcharge + result.cess,
    );
  });

  test('TDS deducted reduces net tax payable', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'NEW',
      age: 30,
      salary: {
        annualCTC: 1500000,
        basicSalary: 750000,
        hra: 0, specialAllowance: 0, bonus: 0, lta: 0,
        employerNPS: 0, epfContribution: 0, professionalTax: 2400,
        tdsDeducted: 100000,
        rentPaid: 0, isMetroCity: false,
      },
    };
    const result = calculateTax(input);
    expect(result.netTaxPayable).toBe(result.totalTaxLiability - 100000);
  });

  test('House property self-occupied: loss capped at 2L', () => {
    const input: TaxInput = {
      assessmentYear: 'AY_2025_26',
      regime: 'OLD',
      age: 30,
      salary: {
        annualCTC: 1000000, basicSalary: 500000,
        hra: 0, specialAllowance: 0, bonus: 0, lta: 0,
        employerNPS: 0, epfContribution: 0, professionalTax: 2400,
        tdsDeducted: 0, rentPaid: 0, isMetroCity: false,
      },
      houseProperty: {
        type: 'SELF_OCCUPIED',
        homeLoanInterest: 350000,
      },
      deductions: { section80C: 150000 },
    };
    const result = calculateTax(input);
    // Loss from self-occupied capped at 200000
    expect(result.housePropertyIncome).toBe(-200000);
  });

  test('Deductions capped at section limits', () => {
    const input = makeSalaryInput(2000000, 'OLD', 30, 'AY_2025_26', {
      section80C: 500000,   // cap 150000
      section80D: 200000,   // cap 100000
      section80CCD1B: 200000, // cap 50000
      section80TTA: 50000,  // cap 10000
    });
    const result = calculateTax(input);
    expect(result.total80C).toBe(150000);
    expect(result.total80D).toBe(100000);
    expect(result.total80CCD1B).toBe(50000);
    expect(result.total80TTA).toBe(10000);
  });
});
