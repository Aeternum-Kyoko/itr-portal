/**
 * Rule-Based Tax Recommendation Engine
 * Analyzes user's income profile and generates personalized
 * tax-saving recommendations without requiring any external AI API
 */

export interface IncomeProfile {
  grossIncome: number;
  basicSalary?: number;
  currentDeductions: {
    section80C: number;
    section80D: number;
    section80CCD1B: number;
    homeLoanInterest: number;
    hra: number;
    rentPaid: number;
    isMetroCity: boolean;
  };
  age: number;
  hasHomeLoan: boolean;
  assessmentYear: string;
}

export interface Recommendation {
  id: string;
  title: string;
  section: string;
  category: string;
  currentUtilization: number;
  maximumLimit: number;
  remainingLimit: number;
  potentialTaxSaving: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  instruments: InvestmentInstrument[];
  isApplicable: boolean;
  regime: 'OLD' | 'BOTH';
}

export interface InvestmentInstrument {
  name: string;
  returns: string;
  lockIn: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  minAmount: number;
}

export interface RecommendationReport {
  totalPotentialSavings: number;
  currentTaxableIncome: number;
  optimizedTaxableIncome: number;
  recommendations: Recommendation[];
  topPriority: Recommendation[];
  learningInsights: string[];
  regimeAdvice: string;
}

// ─── Tax Rate for estimation ──────────────────────────────────────────────
function estimateMarginalRate(income: number): number {
  if (income <= 500000) return 0.05;
  if (income <= 1000000) return 0.20;
  return 0.30;
}

// ─── Recommendation Generators ────────────────────────────────────────────

function generate80CRecommendation(profile: IncomeProfile): Recommendation {
  const limit = 150000;
  const current = Math.min(profile.currentDeductions.section80C, limit);
  const remaining = Math.max(0, limit - current);
  const marginalRate = estimateMarginalRate(profile.grossIncome);
  const potentialSaving = Math.round(remaining * (marginalRate + 0.04)); // including cess

  return {
    id: 'rec-80c',
    title: 'Maximize Section 80C Deductions',
    section: '80C',
    category: 'Tax Saving Investment',
    currentUtilization: current,
    maximumLimit: limit,
    remainingLimit: remaining,
    potentialTaxSaving: potentialSaving,
    priority: remaining > 50000 ? 'HIGH' : remaining > 20000 ? 'MEDIUM' : 'LOW',
    description: remaining > 0
      ? `You have ₹${remaining.toLocaleString('en-IN')} remaining in Section 80C. Investing this amount can save up to ₹${potentialSaving.toLocaleString('en-IN')} in taxes.`
      : 'You have fully utilized your Section 80C limit of ₹1,50,000. Excellent!',
    instruments: [
      { name: 'ELSS Mutual Funds', returns: '12-15% (market-linked)', lockIn: '3 years', riskLevel: 'HIGH', minAmount: 500 },
      { name: 'PPF (Public Provident Fund)', returns: '7.1% (tax-free)', lockIn: '15 years', riskLevel: 'LOW', minAmount: 500 },
      { name: 'NSC (National Savings Certificate)', returns: '7.7%', lockIn: '5 years', riskLevel: 'LOW', minAmount: 1000 },
      { name: 'Tax Saving FD (5-year)', returns: '6-7%', lockIn: '5 years', riskLevel: 'LOW', minAmount: 1000 },
      { name: 'Life Insurance Premium', returns: 'Insurance cover', lockIn: 'Policy term', riskLevel: 'LOW', minAmount: 5000 },
    ],
    isApplicable: true,
    regime: 'OLD',
  };
}

function generate80DRecommendation(profile: IncomeProfile): Recommendation {
  const isSenior = profile.age >= 60;
  const selfLimit = isSenior ? 50000 : 25000;
  const current = Math.min(profile.currentDeductions.section80D, selfLimit);
  const remaining = Math.max(0, selfLimit - current);
  const marginalRate = estimateMarginalRate(profile.grossIncome);
  const potentialSaving = Math.round(remaining * (marginalRate + 0.04));

  return {
    id: 'rec-80d',
    title: 'Health Insurance (Section 80D)',
    section: '80D',
    category: 'Health Insurance',
    currentUtilization: current,
    maximumLimit: selfLimit + 50000, // including parents
    remainingLimit: remaining + 50000, // parents still available
    potentialTaxSaving: potentialSaving,
    priority: current === 0 ? 'HIGH' : 'MEDIUM',
    description: `Buy health insurance for yourself${isSenior ? '' : ', family'} (up to ₹${selfLimit.toLocaleString('en-IN')}) and parents (up to ₹25,000 or ₹50,000 for senior parents). Total maximum: ₹1,00,000.`,
    instruments: [
      { name: 'Individual Health Insurance', returns: 'Medical coverage', lockIn: '1 year', riskLevel: 'LOW', minAmount: 5000 },
      { name: 'Family Floater Policy', returns: 'Family medical coverage', lockIn: '1 year', riskLevel: 'LOW', minAmount: 8000 },
      { name: 'Senior Citizen Health Plan', returns: 'Senior coverage', lockIn: '1 year', riskLevel: 'LOW', minAmount: 15000 },
      { name: 'Critical Illness Rider', returns: 'Critical illness cover', lockIn: '1 year', riskLevel: 'LOW', minAmount: 3000 },
    ],
    isApplicable: true,
    regime: 'OLD',
  };
}

function generateNPSRecommendation(profile: IncomeProfile): Recommendation {
  const limit = 50000;
  const current = Math.min(profile.currentDeductions.section80CCD1B, limit);
  const remaining = Math.max(0, limit - current);
  const marginalRate = estimateMarginalRate(profile.grossIncome);
  const potentialSaving = Math.round(remaining * (marginalRate + 0.04));

  return {
    id: 'rec-nps',
    title: 'Additional NPS Deduction (Section 80CCD(1B))',
    section: '80CCD(1B)',
    category: 'Retirement Planning',
    currentUtilization: current,
    maximumLimit: limit,
    remainingLimit: remaining,
    potentialTaxSaving: potentialSaving,
    priority: remaining > 0 && profile.grossIncome > 500000 ? 'HIGH' : 'LOW',
    description: `Section 80CCD(1B) provides an ADDITIONAL ₹50,000 deduction for NPS contributions, completely separate from your ₹1.5L Section 80C limit. This can save an extra ₹${potentialSaving.toLocaleString('en-IN')} in taxes.`,
    instruments: [
      { name: 'NPS Tier-I (Equity)', returns: '10-12% (market-linked)', lockIn: 'Till age 60', riskLevel: 'MEDIUM', minAmount: 1000 },
      { name: 'NPS Tier-I (Conservative)', returns: '7-9%', lockIn: 'Till age 60', riskLevel: 'LOW', minAmount: 1000 },
    ],
    isApplicable: profile.grossIncome > 500000,
    regime: 'OLD',
  };
}

function generateHRARecommendation(profile: IncomeProfile): Recommendation | null {
  if (!profile.currentDeductions.rentPaid || profile.currentDeductions.rentPaid === 0) return null;
  if (!profile.basicSalary) return null;

  const basic = profile.basicSalary;
  const rentPaid = profile.currentDeductions.rentPaid;
  const isMetro = profile.currentDeductions.isMetroCity;
  const hraReceived = profile.currentDeductions.hra;

  const cond1 = hraReceived;
  const cond2 = isMetro ? basic * 0.5 : basic * 0.4;
  const cond3 = Math.max(0, rentPaid - basic * 0.1);
  const exemption = Math.min(cond1, cond2, cond3);
  const taxableHRA = hraReceived - exemption;

  return {
    id: 'rec-hra',
    title: 'Optimize HRA Exemption',
    section: 'HRA',
    category: 'Salary Optimization',
    currentUtilization: exemption,
    maximumLimit: hraReceived,
    remainingLimit: taxableHRA,
    potentialTaxSaving: 0,
    priority: taxableHRA > 20000 ? 'MEDIUM' : 'LOW',
    description: `Your HRA exemption is ₹${exemption.toLocaleString('en-IN')} out of ₹${hraReceived.toLocaleString('en-IN')} received. ${taxableHRA > 0 ? `₹${taxableHRA.toLocaleString('en-IN')} of your HRA is still taxable. Consider paying higher rent to maximize exemption.` : 'Your HRA is fully exempt!'}`,
    instruments: [],
    isApplicable: true,
    regime: 'OLD',
  };
}

function generateHomeLoanRecommendation(profile: IncomeProfile): Recommendation | null {
  if (profile.hasHomeLoan) return null; // Already has one
  const marginalRate = estimateMarginalRate(profile.grossIncome);
  const maxSaving = Math.round(200000 * (marginalRate + 0.04));

  return {
    id: 'rec-home-loan',
    title: 'Home Loan Interest Deduction (Section 24b)',
    section: '24b',
    category: 'Home Loan',
    currentUtilization: 0,
    maximumLimit: 200000,
    remainingLimit: 200000,
    potentialTaxSaving: maxSaving,
    priority: profile.grossIncome > 800000 ? 'MEDIUM' : 'LOW',
    description: `If you plan to buy a home, home loan interest up to ₹2,00,000/year is deductible under Section 24(b). This can save up to ₹${maxSaving.toLocaleString('en-IN')} in taxes annually.`,
    instruments: [
      { name: 'Home Loan (SBI)', returns: 'Home ownership', lockIn: '20-30 years', riskLevel: 'LOW', minAmount: 1000000 },
      { name: 'Home Loan (HDFC)', returns: 'Home ownership', lockIn: '20-30 years', riskLevel: 'LOW', minAmount: 1000000 },
    ],
    isApplicable: true,
    regime: 'OLD',
  };
}

// ─── Learning Insights Generator ─────────────────────────────────────────
function generateInsights(profile: IncomeProfile, recommendations: Recommendation[]): string[] {
  const insights: string[] = [];
  const totalPotential = recommendations.reduce((sum, r) => sum + r.potentialTaxSaving, 0);

  if (totalPotential > 50000) {
    insights.push(`🎯 You can save an additional ₹${totalPotential.toLocaleString('en-IN')} in taxes with proper tax planning.`);
  }

  if (profile.currentDeductions.section80C < 100000) {
    insights.push('📈 You\'re missing out on significant 80C benefits. ELSS funds offer the shortest lock-in (3 years) with potentially higher returns.');
  }

  if (!profile.currentDeductions.section80D) {
    insights.push('🏥 Health insurance is a must-have for financial security AND tax savings. Premiums qualify under 80D.');
  }

  if (profile.grossIncome > 750000 && !profile.currentDeductions.section80CCD1B) {
    insights.push('🎖️ NPS (80CCD(1B)) is the only way to get ₹50,000 deduction OVER the ₹1.5L 80C limit. It\'s worth considering.');
  }

  if (profile.grossIncome > 1500000) {
    insights.push('⚖️ At your income level, compare both tax regimes carefully. The New Regime might be beneficial if your deductions are limited.');
  }

  insights.push('📅 Start tax planning at the beginning of the financial year to avoid last-minute investments.');

  return insights;
}

// ─── Regime Advice ───────────────────────────────────────────────────────
function generateRegimeAdvice(profile: IncomeProfile): string {
  const totalDeductions = profile.currentDeductions.section80C
    + profile.currentDeductions.section80D
    + profile.currentDeductions.section80CCD1B
    + Math.min(profile.currentDeductions.homeLoanInterest, 200000);

  if (totalDeductions > 300000) {
    return `With deductions of ₹${totalDeductions.toLocaleString('en-IN')}, the Old Tax Regime is likely more beneficial for you. The deductions significantly reduce your taxable income.`;
  } else if (totalDeductions < 150000) {
    return `With relatively low deductions (₹${totalDeductions.toLocaleString('en-IN')}), the New Tax Regime with its lower slab rates may be more advantageous. Consider comparing both regimes.`;
  }
  return `Your deductions (₹${totalDeductions.toLocaleString('en-IN')}) are moderate. We recommend calculating tax under both regimes to make an informed choice. The difference may be small.`;
}

// ─── Main Recommendation Generator ───────────────────────────────────────
export function generateRecommendations(profile: IncomeProfile): RecommendationReport {
  const allRecommendations: Recommendation[] = [];

  // Generate individual recommendations
  allRecommendations.push(generate80CRecommendation(profile));
  allRecommendations.push(generate80DRecommendation(profile));
  allRecommendations.push(generateNPSRecommendation(profile));

  const hraRec = generateHRARecommendation(profile);
  if (hraRec) allRecommendations.push(hraRec);

  const homeLoanRec = generateHomeLoanRecommendation(profile);
  if (homeLoanRec) allRecommendations.push(homeLoanRec);

  const applicable = allRecommendations.filter(r => r.isApplicable);
  const totalPotentialSavings = applicable.reduce((sum, r) => sum + r.potentialTaxSaving, 0);

  const optimizedTaxableIncome = Math.max(
    0,
    profile.grossIncome - applicable.reduce((sum, r) => sum + r.remainingLimit, 0),
  );

  const topPriority = applicable
    .filter(r => r.priority === 'HIGH')
    .sort((a, b) => b.potentialTaxSaving - a.potentialTaxSaving)
    .slice(0, 3);

  return {
    totalPotentialSavings,
    currentTaxableIncome: profile.grossIncome,
    optimizedTaxableIncome,
    recommendations: applicable.sort((a, b) => b.potentialTaxSaving - a.potentialTaxSaving),
    topPriority,
    learningInsights: generateInsights(profile, applicable),
    regimeAdvice: generateRegimeAdvice(profile),
  };
}
