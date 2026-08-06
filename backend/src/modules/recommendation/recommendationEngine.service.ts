/**
 * Tax-Saving Recommendation Engine
 * Analyzes user's income profile and generates personalized tax-saving recommendations
 */

import type { IncomeProfile, Recommendation, RecommendationReport, InvestmentInstrument } from '../../types';

const INSTRUMENTS: Record<string, InvestmentInstrument[]> = {
  '80C': [
    { name: 'PPF (Public Provident Fund)', returns: '~7.1% (tax-free)', lockIn: '15 years', riskLevel: 'LOW', minAmount: 500 },
    { name: 'ELSS (Equity Linked Savings Scheme)', returns: 'Market-linked (12-15% expected)', lockIn: '3 years', riskLevel: 'HIGH', minAmount: 500 },
    { name: 'Tax Saving FD', returns: '~6-7%', lockIn: '5 years', riskLevel: 'LOW', minAmount: 1000 },
    { name: 'NSC (National Savings Certificate)', returns: '~7.7%', lockIn: '5 years', riskLevel: 'LOW', minAmount: 1000 },
    { name: 'NPS Tier-I', returns: 'Market-linked', lockIn: 'Till age 60', riskLevel: 'MEDIUM', minAmount: 500 },
  ],
  '80D': [
    { name: 'Health Insurance (Mediclaim)', returns: 'Risk coverage', lockIn: 'Annual renewal', riskLevel: 'LOW', minAmount: 2000 },
    { name: 'Family Floater Health Plan', returns: 'Risk coverage for family', lockIn: 'Annual renewal', riskLevel: 'LOW', minAmount: 5000 },
  ],
  '80CCD(1B)': [
    { name: 'NPS Additional Contribution', returns: 'Market-linked', lockIn: 'Till age 60', riskLevel: 'MEDIUM', minAmount: 1000 },
  ],
  '24b': [
    { name: 'Home Loan Interest Payment', returns: 'Tax deduction on interest', lockIn: 'Loan tenure', riskLevel: 'LOW', minAmount: 0 },
  ],
};

function calculateTaxSaving(income: number, section: string, remainingLimit: number): number {
  let rate = 0.30;
  if (income <= 500000) rate = 0.05;
  else if (income <= 1000000) rate = 0.20;
  else rate = 0.30;
  return Math.round(remainingLimit * rate);
}

export function generateRecommendations(profile: IncomeProfile): RecommendationReport {
  const { grossIncome, currentDeductions, age, hasHomeLoan, assessmentYear } = profile;
  const recommendations: Recommendation[] = [];
  let totalPotentialSavings = 0;

  // ─── 80C ─────────────────────────────────────────────────────────────────
  const limit80C = 150000;
  const remaining80C = Math.max(0, limit80C - currentDeductions.section80C);
  const saving80C = calculateTaxSaving(grossIncome, '80C', remaining80C);
  recommendations.push({
    id: 'rec-80c',
    title: 'Maximize Section 80C Investments',
    section: '80C',
    category: 'Investment',
    currentUtilization: currentDeductions.section80C,
    maximumLimit: limit80C,
    remainingLimit: remaining80C,
    potentialTaxSaving: saving80C,
    priority: remaining80C > 50000 ? 'HIGH' : 'MEDIUM',
    description: `You have ₹${remaining80C.toLocaleString('en-IN')} remaining under Section 80C. Invest in PPF, ELSS, or other eligible instruments to save up to ₹${saving80C.toLocaleString('en-IN')} in taxes.`,
    instruments: INSTRUMENTS['80C'],
    isApplicable: remaining80C > 0,
    regime: 'OLD',
  });
  if (remaining80C > 0) totalPotentialSavings += saving80C;

  // ─── 80D ─────────────────────────────────────────────────────────────────
  const limit80D = age >= 60 ? 50000 : 25000;
  const remaining80D = Math.max(0, limit80D - currentDeductions.section80D);
  const saving80D = calculateTaxSaving(grossIncome, '80D', remaining80D);
  recommendations.push({
    id: 'rec-80d',
    title: 'Health Insurance Premium (Section 80D)',
    section: '80D',
    category: 'Insurance',
    currentUtilization: currentDeductions.section80D,
    maximumLimit: limit80D,
    remainingLimit: remaining80D,
    potentialTaxSaving: saving80D,
    priority: remaining80D > 0 ? 'MEDIUM' : 'LOW',
    description: `Claim up to ₹${limit80D.toLocaleString('en-IN')} for health insurance premium${age >= 60 ? ' (Senior Citizen rate)' : ''}. Remaining: ₹${remaining80D.toLocaleString('en-IN')}.`,
    instruments: INSTRUMENTS['80D'],
    isApplicable: remaining80D > 0,
    regime: 'OLD',
  });
  if (remaining80D > 0) totalPotentialSavings += saving80D;

  // ─── 80CCD(1B) ───────────────────────────────────────────────────────────
  const limit80CCD1B = 50000;
  const remaining80CCD1B = Math.max(0, limit80CCD1B - currentDeductions.section80CCD1B);
  const saving80CCD1B = calculateTaxSaving(grossIncome, '80CCD(1B)', remaining80CCD1B);
  recommendations.push({
    id: 'rec-80ccd1b',
    title: 'Additional NPS Contribution (80CCD(1B))',
    section: '80CCD(1B)',
    category: 'Retirement',
    currentUtilization: currentDeductions.section80CCD1B,
    maximumLimit: limit80CCD1B,
    remainingLimit: remaining80CCD1B,
    potentialTaxSaving: saving80CCD1B,
    priority: 'MEDIUM',
    description: `Get an EXTRA ₹50,000 deduction (over and above 80C) by investing in NPS. Save up to ₹${saving80CCD1B.toLocaleString('en-IN')} more.`,
    instruments: INSTRUMENTS['80CCD(1B)'],
    isApplicable: remaining80CCD1B > 0,
    regime: 'OLD',
  });
  if (remaining80CCD1B > 0) totalPotentialSavings += saving80CCD1B;

  // ─── HRA ─────────────────────────────────────────────────────────────────
  if (currentDeductions.rentPaid > 0 && currentDeductions.hra > 0) {
    const basicSalary = profile.basicSalary || grossIncome * 0.5;
    const condition1 = currentDeductions.hra;
    const condition2 = currentDeductions.isMetroCity ? basicSalary * 0.5 : basicSalary * 0.4;
    const condition3 = Math.max(0, currentDeductions.rentPaid - basicSalary * 0.1);
    const hraExemption = Math.min(condition1, condition2, condition3);
    recommendations.push({
      id: 'rec-hra',
      title: 'HRA Exemption Optimization',
      section: 'HRA',
      category: 'Salary',
      currentUtilization: 0,
      maximumLimit: hraExemption,
      remainingLimit: hraExemption,
      potentialTaxSaving: calculateTaxSaving(grossIncome, 'HRA', hraExemption),
      priority: 'MEDIUM',
      description: `You can claim HRA exemption of up to ₹${hraExemption.toLocaleString('en-IN')} based on your rent and salary details.`,
      instruments: [],
      isApplicable: true,
      regime: 'OLD',
    });
  }

  // ─── Home Loan Interest 24(b) ────────────────────────────────────────────
  if (hasHomeLoan && currentDeductions.homeLoanInterest < 200000) {
    const remaining24b = 200000 - currentDeductions.homeLoanInterest;
    recommendations.push({
      id: 'rec-24b',
      title: 'Home Loan Interest Deduction (Section 24(b))',
      section: '24(b)',
      category: 'House Property',
      currentUtilization: currentDeductions.homeLoanInterest,
      maximumLimit: 200000,
      remainingLimit: remaining24b,
      potentialTaxSaving: calculateTaxSaving(grossIncome, '24b', remaining24b),
      priority: 'LOW',
      description: `You can claim up to ₹2,00,000 on home loan interest. Currently claiming ₹${currentDeductions.homeLoanInterest.toLocaleString('en-IN')}.`,
      instruments: INSTRUMENTS['24b'],
      isApplicable: true,
      regime: 'OLD',
    });
  }

  // ─── Regime Advice ───────────────────────────────────────────────────────
  const totalDeductions = currentDeductions.section80C + currentDeductions.section80D + currentDeductions.section80CCD1B + currentDeductions.homeLoanInterest;
  const regimeAdvice = totalDeductions >= 350000
    ? 'Based on your deduction profile, the OLD Tax Regime is likely better for you. Your total deductions exceed the break-even point of ₹3.5L.'
    : 'Based on your current deductions, the NEW Tax Regime might be better. Consider increasing investments under 80C to benefit from the Old Regime.';

  // ─── Learning Insights ───────────────────────────────────────────────────
  const learningInsights: string[] = [
    `Total potential tax savings: ₹${totalPotentialSavings.toLocaleString('en-IN')}`,
    `Current deductions: ₹${totalDeductions.toLocaleString('en-IN')}`,
    regimeAdvice,
  ];

  if (remaining80C > 50000) learningInsights.push('Priority: Maximize 80C investments first - highest tax saving potential');
  if (remaining80CCD1B > 0) learningInsights.push('NPS 80CCD(1B) gives extra ₹50K deduction OVER and ABOVE 80C - unique benefit');

  const topPriority = recommendations
    .filter(r => r.isApplicable && r.priority === 'HIGH')
    .sort((a, b) => b.potentialTaxSaving - a.potentialTaxSaving);

  const currentTaxableIncome = Math.max(0, grossIncome - totalDeductions);
  const optimizedTaxableIncome = Math.max(0, grossIncome - totalDeductions - recommendations.filter(r => r.isApplicable).reduce((sum, r) => sum + r.remainingLimit, 0));

  return {
    totalPotentialSavings,
    currentTaxableIncome,
    optimizedTaxableIncome,
    recommendations: recommendations.filter(r => r.isApplicable),
    topPriority,
    learningInsights,
    regimeAdvice,
  };
}
