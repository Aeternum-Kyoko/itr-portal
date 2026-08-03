/**
 * Assessment Engine
 * Compares user's filing answers against correct answers
 * and generates weighted accuracy scores with detailed feedback
 */

export interface DeductionClassification {
  [description: string]: string; // section
}

export interface UserAnswers {
  selectedIncomeSources: string[];
  incomeData: Record<string, unknown>;
  deductionClassification: DeductionClassification;
  selectedRegime: 'OLD' | 'NEW';
  calculatedTax: number;
  totalDeductions: number;
  quizScore?: number; // 0-100
}

export interface CorrectAnswers {
  deductionClassification: DeductionClassification;
  recommendedRegime: 'OLD' | 'NEW';
  taxLiability: { old: number; new: number };
  taxableIncome: { old: number; new: number };
  totalDeductions?: number;
}

export interface Mistake {
  field: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  category: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  articleSlug?: string;
}

export interface ScoreBreakdown {
  incomeClassification: { score: number; maxScore: number; weight: number };
  deductionClassification: { score: number; maxScore: number; weight: number };
  taxCalculation: { score: number; maxScore: number; weight: number };
  optimization: { score: number; maxScore: number; weight: number };
  quiz: { score: number; maxScore: number; weight: number };
  totalScore: number;
  grade: string;
}

export interface AssessmentResult {
  scoreBreakdown: ScoreBreakdown;
  mistakes: Mistake[];
  strengths: string[];
  improvements: string[];
  recommendedArticles: string[];
  xpEarned: number;
}

// ─── Scoring Weights ──────────────────────────────────────────────────────
const WEIGHTS = {
  incomeClassification: 30,
  deductionClassification: 30,
  taxCalculation: 20,
  optimization: 10,
  quiz: 10,
};

// ─── Section knowledge map ───────────────────────────────────────────────
const SECTION_KNOWLEDGE: Record<string, { articleSlug: string; explanation: string }> = {
  '80C': {
    articleSlug: 'section-80c-guide',
    explanation: 'Section 80C covers investments like PPF, ELSS, NSC, tax-saving FDs, EPF, and payment of life insurance premium, tuition fees, and home loan principal. Maximum limit: ₹1.5 lakh.',
  },
  '80D': {
    articleSlug: 'section-80d-health-insurance',
    explanation: 'Section 80D covers health insurance premiums paid for self, spouse, children, and parents. Maximum ₹25,000 for self/family and ₹25,000 for parents (₹50,000 if senior citizen).',
  },
  '80CCD(1B)': {
    articleSlug: 'nps-tax-benefits',
    explanation: 'Section 80CCD(1B) allows an ADDITIONAL deduction of ₹50,000 for NPS contributions, over and above the ₹1.5 lakh 80C limit.',
  },
  '24b': {
    articleSlug: 'section-24b-home-loan',
    explanation: 'Section 24(b) allows deduction of home loan interest under the head Income from House Property. For self-occupied property, the maximum is ₹2 lakh.',
  },
  '80TTA': {
    articleSlug: 'intro-indian-income-tax',
    explanation: 'Section 80TTA allows deduction of up to ₹10,000 on interest from savings bank accounts for individuals below 60 years.',
  },
  '80TTB': {
    articleSlug: 'intro-indian-income-tax',
    explanation: 'Section 80TTB allows deduction of up to ₹50,000 on interest from bank deposits for senior citizens (age 60+).',
  },
};

// ─── Grade determination ─────────────────────────────────────────────────
function getGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

// ─── Deduction Classification Scoring ───────────────────────────────────
function scoreDeductionClassification(
  userClassification: DeductionClassification,
  correctClassification: DeductionClassification,
  mistakes: Mistake[],
): number {
  const items = Object.keys(correctClassification);
  if (items.length === 0) return 100;

  let correct = 0;
  for (const item of items) {
    const userSection = userClassification[item] || '';
    const correctSection = correctClassification[item];
    if (userSection.toLowerCase().replace(/\s/g, '') === correctSection.toLowerCase().replace(/\s/g, '')) {
      correct++;
    } else {
      const knowledge = SECTION_KNOWLEDGE[correctSection];
      mistakes.push({
        field: `Deduction: ${item}`,
        userAnswer: userSection || 'Not classified',
        correctAnswer: correctSection,
        explanation: knowledge?.explanation || `${item} should be classified under ${correctSection}.`,
        category: 'Deduction Classification',
        severity: 'HIGH',
        articleSlug: knowledge?.articleSlug,
      });
    }
  }
  return Math.round((correct / items.length) * 100);
}

// ─── Tax Calculation Scoring ─────────────────────────────────────────────
function scoreTaxCalculation(
  userTax: number,
  correctTax: number,
  regime: 'OLD' | 'NEW',
  mistakes: Mistake[],
): number {
  if (correctTax === 0) return userTax === 0 ? 100 : 50;
  const deviation = Math.abs(userTax - correctTax) / correctTax;
  if (deviation <= 0.02) return 100; // within 2%
  if (deviation <= 0.05) return 85;  // within 5%
  if (deviation <= 0.10) return 70;  // within 10%
  if (deviation <= 0.20) return 50;  // within 20%

  mistakes.push({
    field: 'Tax Calculation',
    userAnswer: `₹${userTax.toLocaleString('en-IN')}`,
    correctAnswer: `₹${correctTax.toLocaleString('en-IN')}`,
    explanation: `Your tax calculation is off by ${Math.round(deviation * 100)}%. Check your income figures, applicable deductions, and tax slabs for the ${regime} regime.`,
    category: 'Tax Calculation',
    severity: 'MEDIUM',
    articleSlug: 'old-vs-new-regime',
  });
  return 20;
}

// ─── Regime Optimization Scoring ─────────────────────────────────────────
function scoreOptimization(
  userRegime: 'OLD' | 'NEW',
  recommendedRegime: 'OLD' | 'NEW',
  mistakes: Mistake[],
): number {
  if (userRegime === recommendedRegime) return 100;
  mistakes.push({
    field: 'Regime Selection',
    userAnswer: `${userRegime} Regime`,
    correctAnswer: `${recommendedRegime} Regime`,
    explanation: `The ${recommendedRegime} Tax Regime results in lower tax liability for this income profile. Always compare both regimes before filing.`,
    category: 'Tax Optimization',
    severity: 'MEDIUM',
    articleSlug: 'old-vs-new-regime',
  });
  return 0;
}

// ─── Income Classification Scoring ───────────────────────────────────────
function scoreIncomeClassification(
  selectedSources: string[],
  incomeData: Record<string, unknown>,
  mistakes: Mistake[],
): number {
  let score = 100;
  // Check if they missed income sources evident in the data
  if (incomeData.salary && !selectedSources.includes('SALARY')) {
    score -= 30;
    mistakes.push({
      field: 'Income Classification',
      userAnswer: 'Salary not selected',
      correctAnswer: 'Salary income must be selected',
      explanation: 'The case includes salary income. You must select "Salary" as an income source.',
      category: 'Income Classification',
      severity: 'HIGH',
    });
  }
  if (incomeData.capitalGains && !selectedSources.includes('CAPITAL_GAINS')) {
    score -= 30;
    mistakes.push({
      field: 'Income Classification',
      userAnswer: 'Capital Gains not selected',
      correctAnswer: 'Capital Gains income must be selected',
      explanation: 'The case includes capital gains. You must select "Capital Gains" as an income source.',
      category: 'Income Classification',
      severity: 'HIGH',
    });
  }
  if (incomeData.houseProperty && !selectedSources.includes('HOUSE_PROPERTY')) {
    score -= 20;
    mistakes.push({
      field: 'Income Classification',
      userAnswer: 'House Property not selected',
      correctAnswer: 'House Property income must be selected',
      explanation: 'The case includes house property details. You must select "House Property" as an income source.',
      category: 'Income Classification',
      severity: 'MEDIUM',
    });
  }
  return Math.max(0, score);
}

// ─── Main Assessment Function ─────────────────────────────────────────────
export function assessAttempt(
  userAnswers: UserAnswers,
  correctAnswers: CorrectAnswers,
  caseIncomeData: Record<string, unknown>,
): AssessmentResult {
  const mistakes: Mistake[] = [];

  // Score each component
  const incomeScore = scoreIncomeClassification(
    userAnswers.selectedIncomeSources,
    caseIncomeData,
    mistakes,
  );

  const deductionScore = scoreDeductionClassification(
    userAnswers.deductionClassification,
    correctAnswers.deductionClassification,
    mistakes,
  );

  const correctTaxForRegime = userAnswers.selectedRegime === 'OLD'
    ? correctAnswers.taxLiability.old
    : correctAnswers.taxLiability.new;

  const taxScore = scoreTaxCalculation(
    userAnswers.calculatedTax,
    correctTaxForRegime,
    userAnswers.selectedRegime,
    mistakes,
  );

  const optimizationScore = scoreOptimization(
    userAnswers.selectedRegime,
    correctAnswers.recommendedRegime,
    mistakes,
  );

  const quizScore = userAnswers.quizScore ?? 0;

  // Weighted total
  const totalScore = Math.round(
    (incomeScore * WEIGHTS.incomeClassification +
      deductionScore * WEIGHTS.deductionClassification +
      taxScore * WEIGHTS.taxCalculation +
      optimizationScore * WEIGHTS.optimization +
      quizScore * WEIGHTS.quiz) / 100,
  );

  const scoreBreakdown: ScoreBreakdown = {
    incomeClassification: { score: incomeScore, maxScore: 100, weight: WEIGHTS.incomeClassification },
    deductionClassification: { score: deductionScore, maxScore: 100, weight: WEIGHTS.deductionClassification },
    taxCalculation: { score: taxScore, maxScore: 100, weight: WEIGHTS.taxCalculation },
    optimization: { score: optimizationScore, maxScore: 100, weight: WEIGHTS.optimization },
    quiz: { score: quizScore, maxScore: 100, weight: WEIGHTS.quiz },
    totalScore,
    grade: getGrade(totalScore),
  };

  // Strengths & improvements
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (incomeScore >= 80) strengths.push('Income Classification');
  else improvements.push('Income Classification');

  if (deductionScore >= 80) strengths.push('Deduction Classification');
  else improvements.push('Deduction Classification');

  if (taxScore >= 80) strengths.push('Tax Calculation');
  else improvements.push('Tax Calculation');

  if (optimizationScore === 100) strengths.push('Regime Optimization');
  else improvements.push('Tax Regime Selection');

  if (quizScore >= 70) strengths.push('Tax Knowledge Quiz');
  else improvements.push('Tax Knowledge (Quiz)');

  // Recommended articles from mistakes
  const articleSlugs = [...new Set(
    mistakes.filter(m => m.articleSlug).map(m => m.articleSlug as string),
  )];
  if (improvements.includes('Tax Regime Selection')) articleSlugs.push('old-vs-new-regime');
  if (improvements.includes('Tax Knowledge (Quiz)')) articleSlugs.push('intro-indian-income-tax');

  // XP based on score
  const xpEarned = Math.round(totalScore * 1.5);

  return { scoreBreakdown, mistakes, strengths, improvements, recommendedArticles: [...new Set(articleSlugs)], xpEarned };
}
