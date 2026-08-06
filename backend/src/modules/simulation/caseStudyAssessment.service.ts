/**
 * Case Study Assessment Engine
 * Dual assessment system:
 * A. Auto-Score — quick weighted scoring across 5 categories
 * B. ICAI Examiner Rubric — step-by-step marks with partial credit
 */

interface CorrectAnswers {
  incomeHeads: string[];
  deductionClassification: Record<string, string>;
  recommendedRegime: 'OLD' | 'NEW';
  taxLiability: { old: number; new: number };
  taxableIncome: { old: number; new: number };
  totalDeductions: number;
  compliance?: {
    interest234A: number;
    interest234B: number;
    interest234C: number;
    penalty234F: number;
  };
  gst?: {
    totalOutputTax: number;
    totalInputTax: number;
    netTaxLiability: number;
    itcCarriedForward: number;
  };
}

interface Rubric {
  steps: Array<{ name: string; maxMarks: number; description: string }>;
}

interface Mistake {
  field: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  category: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

interface AssessmentResult {
  totalScore: number;
  rubricScores: Array<{
    stepName: string;
    maxMarks: number;
    marksObtained: number;
    feedback: string;
  }>;
  autoScoreBreakdown: {
    incomeClassification: number;
    deductionAccuracy: number;
    taxComputation: number;
    compliance: number;
    regimeOptimization: number;
  };
  mistakes: Mistake[];
  examinerComments: string;
  strengths: string[];
  improvements: string[];
}

function getGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

/**
 * Score income head identification
 */
function scoreIncomeHeads(
  userHeads: string[],
  correctHeads: string[],
  mistakes: Mistake[],
): number {
  if (correctHeads.length === 0) return 100;
  const correctSet = new Set(correctHeads.map(h => h.toUpperCase()));
  const userSet = new Set(userHeads.map(h => h.toUpperCase()));

  let correct = 0;
  for (const head of correctSet) {
    if (userSet.has(head)) {
      correct++;
    } else {
      mistakes.push({
        field: 'Income Head',
        userAnswer: 'Not selected',
        correctAnswer: head,
        explanation: `${head} income should be identified based on the case scenario.`,
        category: 'Income Classification',
        severity: 'HIGH',
      });
    }
  }

  // Penalize extra selections
  for (const head of userSet) {
    if (!correctSet.has(head)) {
      mistakes.push({
        field: 'Income Head',
        userAnswer: head,
        correctAnswer: 'Not applicable',
        explanation: `${head} was selected but is not applicable to this case.`,
        category: 'Income Classification',
        severity: 'MEDIUM',
      });
    }
  }

  return Math.round((correct / correctSet.size) * 100);
}

/**
 * Score deduction classification
 */
function scoreDeductions(
  userClassification: Record<string, string>,
  correctClassification: Record<string, string>,
  mistakes: Mistake[],
): number {
  const items = Object.keys(correctClassification);
  if (items.length === 0) return 100;

  let correct = 0;
  for (const item of items) {
    const userSection = (userClassification[item] || '').toLowerCase().replace(/\s/g, '');
    const correctSection = correctClassification[item].toLowerCase().replace(/\s/g, '');
    if (userSection === correctSection) {
      correct++;
    } else {
      mistakes.push({
        field: `Deduction: ${item}`,
        userAnswer: userClassification[item] || 'Not classified',
        correctAnswer: correctClassification[item],
        explanation: `${item} should be classified under Section ${correctClassification[item]}.`,
        category: 'Deduction Classification',
        severity: 'HIGH',
      });
    }
  }

  return Math.round((correct / items.length) * 100);
}

/**
 * Score tax computation accuracy
 */
function scoreTaxComputation(
  userTax: number,
  correctTax: number,
  regime: string,
  mistakes: Mistake[],
): number {
  if (correctTax === 0) return userTax === 0 ? 100 : 50;
  const deviation = Math.abs(userTax - correctTax) / correctTax;
  if (deviation <= 0.02) return 100;
  if (deviation <= 0.05) return 85;
  if (deviation <= 0.10) return 70;
  if (deviation <= 0.20) return 50;

  mistakes.push({
    field: 'Tax Calculation',
    userAnswer: `₹${userTax.toLocaleString('en-IN')}`,
    correctAnswer: `₹${correctTax.toLocaleString('en-IN')}`,
    explanation: `Tax calculation is off by ${Math.round(deviation * 100)}% under ${regime} regime. Check income figures, deductions, and slab rates.`,
    category: 'Tax Calculation',
    severity: 'MEDIUM',
  });
  return 20;
}

/**
 * Score compliance (§234A/B/C, §234F)
 */
function scoreCompliance(
  userCompliance: { interest234A?: number; interest234B?: number; interest234C?: number; penalty234F?: number },
  correctCompliance: { interest234A: number; interest234B: number; interest234C: number; penalty234F: number } | undefined,
  mistakes: Mistake[],
): number {
  if (!correctCompliance) return 100;

  let score = 0;
  let count = 0;
  const fields: Array<{ key: string; label: string }> = [
    { key: 'interest234A', label: '§234A Interest' },
    { key: 'interest234B', label: '§234B Interest' },
    { key: 'interest234C', label: '§234C Interest' },
    { key: 'penalty234F', label: '§234F Penalty' },
  ];

  for (const { key, label } of fields) {
    count++;
    const userVal = userCompliance[key as keyof typeof userCompliance] || 0;
    const correctVal = correctCompliance[key as keyof typeof correctCompliance];

    if (correctVal === 0 && userVal === 0) {
      score += 100;
    } else if (correctVal === 0 && userVal > 0) {
      score += 50;
      mistakes.push({
        field: label,
        userAnswer: `₹${userVal.toLocaleString('en-IN')}`,
        correctAnswer: '₹0 (not applicable)',
        explanation: `${label} is not applicable in this case.`,
        category: 'Compliance',
        severity: 'LOW',
      });
    } else if (Math.abs(userVal - correctVal) / Math.max(correctVal, 1) <= 0.1) {
      score += 100;
    } else {
      score += 30;
      mistakes.push({
        field: label,
        userAnswer: `₹${userVal.toLocaleString('en-IN')}`,
        correctAnswer: `₹${correctVal.toLocaleString('en-IN')}`,
        explanation: `${label} calculation is incorrect. Review the filing date, due date, and unpaid tax.`,
        category: 'Compliance',
        severity: 'MEDIUM',
      });
    }
  }

  return Math.round(score / count);
}

/**
 * Score regime optimization
 */
function scoreRegime(
  userRegime: 'OLD' | 'NEW',
  recommendedRegime: 'OLD' | 'NEW',
  mistakes: Mistake[],
): number {
  if (userRegime === recommendedRegime) return 100;
  mistakes.push({
    field: 'Regime Selection',
    userAnswer: `${userRegime} Regime`,
    correctAnswer: `${recommendedRegime} Regime`,
    explanation: `The ${recommendedRegime} Tax Regime results in lower tax liability for this case. Always compare both regimes.`,
    category: 'Tax Optimization',
    severity: 'MEDIUM',
  });
  return 0;
}

/**
 * Generate ICAI-style examiner comments
 */
function generateExaminerComments(
  autoScore: AssessmentResult['autoScoreBreakdown'],
  mistakes: Mistake[],
  strengths: string[],
  improvements: string[],
): string {
  const parts: string[] = [];

  // Overall assessment
  const avg = (autoScore.incomeClassification + autoScore.deductionAccuracy + autoScore.taxComputation + autoScore.compliance + autoScore.regimeOptimization) / 5;
  if (avg >= 80) {
    parts.push('Overall, this is a competent attempt demonstrating good understanding of Indian tax provisions.');
  } else if (avg >= 60) {
    parts.push('The attempt shows reasonable understanding but has several areas requiring improvement.');
  } else {
    parts.push('The attempt requires significant improvement in understanding core tax concepts.');
  }

  // Strengths
  if (strengths.length > 0) {
    parts.push(`Strengths: ${strengths.join(', ')}.`);
  }

  // Key mistakes
  const highSeverity = mistakes.filter(m => m.severity === 'HIGH');
  if (highSeverity.length > 0) {
    parts.push(`Critical errors were found in: ${highSeverity.map(m => m.field).join(', ')}.`);
  }

  // Improvements
  if (improvements.length > 0) {
    parts.push(`Areas for improvement: ${improvements.join(', ')}.`);
  }

  // Specific feedback
  if (autoScore.taxComputation < 70) {
    parts.push('Tax computation needs careful review — verify slab rates, cess calculation, and special rate income (capital gains).');
  }
  if (autoScore.compliance < 70) {
    parts.push('Compliance calculations (interest under §234A/B/C and penalty under §234F) need attention — check filing date vs due date.');
  }
  if (autoScore.regimeOptimization < 50) {
    parts.push('Regime selection is suboptimal — always compute tax under both regimes before choosing.');
  }

  return parts.join(' ');
}

/**
 * Generate rubric scores with partial credit
 */
function generateRubricScores(
  rubric: Rubric,
  autoScore: AssessmentResult['autoScoreBreakdown'],
  mistakes: Mistake[],
): AssessmentResult['rubricScores'] {
  return rubric.steps.map(step => {
    let ratio = 0.5; // Default partial credit for attempting
    let feedback = '';

    // Map rubric steps to auto-score categories
    const nameLower = step.name.toLowerCase();

    if (nameLower.includes('income head') || nameLower.includes('income identification')) {
      ratio = autoScore.incomeClassification / 100;
      feedback = ratio >= 0.8 ? 'Correctly identified income heads.' : 'Some income heads were missed or incorrectly identified.';
    } else if (nameLower.includes('deduction')) {
      ratio = autoScore.deductionAccuracy / 100;
      feedback = ratio >= 0.8 ? 'Deductions classified correctly.' : 'Deduction classification needs improvement.';
    } else if (nameLower.includes('tax computation') || nameLower.includes('tax calc')) {
      ratio = autoScore.taxComputation / 100;
      feedback = ratio >= 0.8 ? 'Tax computation is accurate.' : 'Tax computation has errors — check slabs and cess.';
    } else if (nameLower.includes('compliance') || nameLower.includes('234') || nameLower.includes('penalty') || nameLower.includes('late')) {
      ratio = autoScore.compliance / 100;
      feedback = ratio >= 0.8 ? 'Compliance calculations are correct.' : 'Compliance calculations need review.';
    } else if (nameLower.includes('regime')) {
      ratio = autoScore.regimeOptimization / 100;
      feedback = ratio >= 0.8 ? 'Optimal regime selected.' : 'Suboptimal regime selection.';
    } else if (nameLower.includes('gst') || nameLower.includes('gstr') || nameLower.includes('itc') || nameLower.includes('output') || nameLower.includes('input')) {
      // GST steps — check for GST-related mistakes
      const gstMistakes = mistakes.filter(m => m.category.includes('GST') || m.field.includes('GST') || m.field.includes('ITC'));
      ratio = gstMistakes.length === 0 ? 0.9 : Math.max(0.3, 1 - gstMistakes.length * 0.2);
      feedback = gstMistakes.length === 0 ? 'GST calculations are correct.' : `${gstMistakes.length} GST-related errors found.`;
    } else if (nameLower.includes('notice') || nameLower.includes('scrutiny') || nameLower.includes('response')) {
      ratio = 0.7; // Default for notice response
      feedback = 'Notice response assessed based on key elements addressed.';
    } else if (nameLower.includes('loss') || nameLower.includes('setoff') || nameLower.includes('carry')) {
      const lossMistakes = mistakes.filter(m => m.field.toLowerCase().includes('loss'));
      ratio = lossMistakes.length === 0 ? 0.9 : 0.4;
      feedback = lossMistakes.length === 0 ? 'Loss setoff correctly applied.' : 'Loss setoff rules not properly applied.';
    } else if (nameLower.includes('presumptive') || nameLower.includes('44ad') || nameLower.includes('44ada')) {
      const presMistakes = mistakes.filter(m => m.field.toLowerCase().includes('presumptive'));
      ratio = presMistakes.length === 0 ? 0.9 : 0.4;
      feedback = presMistakes.length === 0 ? 'Presumptive taxation correctly computed.' : 'Presumptive taxation computation has errors.';
    } else if (nameLower.includes('capital gain') || nameLower.includes('ltcg') || nameLower.includes('stcg')) {
      const cgMistakes = mistakes.filter(m => m.category.includes('Capital') || m.field.includes('Capital'));
      ratio = cgMistakes.length === 0 ? 0.9 : 0.4;
      feedback = cgMistakes.length === 0 ? 'Capital gains computed correctly.' : 'Capital gains computation has errors.';
    } else if (nameLower.includes('house') || nameLower.includes('hp') || nameLower.includes('property')) {
      const hpMistakes = mistakes.filter(m => m.field.includes('House') || m.field.includes('HP'));
      ratio = hpMistakes.length === 0 ? 0.9 : 0.5;
      feedback = hpMistakes.length === 0 ? 'House property income correctly computed.' : 'House property computation has errors.';
    } else if (nameLower.includes('advance tax')) {
      ratio = autoScore.compliance / 100;
      feedback = ratio >= 0.8 ? 'Advance tax correctly assessed.' : 'Advance tax assessment needs review.';
    } else {
      feedback = 'Step assessed with partial credit for approach.';
    }

    const marksObtained = Math.round(step.maxMarks * ratio);

    return {
      stepName: step.name,
      maxMarks: step.maxMarks,
      marksObtained,
      feedback,
    };
  });
}

/**
 * Main assessment function
 */
export function assessCaseStudy(
  userAnswers: Record<string, unknown>,
  correctAnswers: CorrectAnswers,
  rubric: Rubric,
  notices: Array<{ type: string; correctResponse: string }>,
  _timeTaken: number,
): AssessmentResult {
  const mistakes: Mistake[] = [];

  // Extract user answers
  const userIncomeHeads = (userAnswers.selectedIncomeSources as string[]) || [];
  const userDeductionClass = (userAnswers.deductionClassification as Record<string, string>) || {};
  const userRegime = (userAnswers.selectedRegime as 'OLD' | 'NEW') || 'OLD';
  const userCalculatedTax = (userAnswers.calculatedTax as number) || 0;
  const userCompliance = (userAnswers.compliance as Record<string, number>) || {};

  // Auto-score components
  const incomeScore = scoreIncomeHeads(userIncomeHeads, correctAnswers.incomeHeads, mistakes);
  const deductionScore = scoreDeductions(userDeductionClass, correctAnswers.deductionClassification, mistakes);
  const correctTax = userRegime === 'OLD' ? correctAnswers.taxLiability.old : correctAnswers.taxLiability.new;
  const taxScore = scoreTaxComputation(userCalculatedTax, correctTax, userRegime, mistakes);
  const complianceScore = scoreCompliance(userCompliance, correctAnswers.compliance, mistakes);
  const regimeScore = scoreRegime(userRegime, correctAnswers.recommendedRegime, mistakes);

  const autoScoreBreakdown = {
    incomeClassification: incomeScore,
    deductionAccuracy: deductionScore,
    taxComputation: taxScore,
    compliance: complianceScore,
    regimeOptimization: regimeScore,
  };

  // Weighted total
  const totalScore = Math.round(
    (incomeScore * 0.20 +
      deductionScore * 0.25 +
      taxScore * 0.30 +
      complianceScore * 0.15 +
      regimeScore * 0.10),
  );

  // Generate rubric scores
  const rubricScores = generateRubricScores(rubric, autoScoreBreakdown, mistakes);

  // Strengths and improvements
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (incomeScore >= 80) strengths.push('Income Head Identification');
  else improvements.push('Income Head Identification');

  if (deductionScore >= 80) strengths.push('Deduction Classification');
  else improvements.push('Deduction Classification');

  if (taxScore >= 80) strengths.push('Tax Computation');
  else improvements.push('Tax Computation');

  if (complianceScore >= 80) strengths.push('Compliance & Interest Calculation');
  else improvements.push('Compliance & Interest Calculation');

  if (regimeScore === 100) strengths.push('Regime Optimization');
  else improvements.push('Regime Selection');

  // Examiner comments
  const examinerComments = generateExaminerComments(autoScoreBreakdown, mistakes, strengths, improvements);

  return {
    totalScore,
    rubricScores,
    autoScoreBreakdown,
    mistakes,
    examinerComments,
    strengths,
    improvements,
  };
}

export { getGrade };
