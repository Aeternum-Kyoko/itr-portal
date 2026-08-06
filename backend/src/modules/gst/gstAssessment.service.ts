/**
 * GST Assessment Engine
 * Evaluates user's GST return filing against correct answers
 * Generates weighted accuracy scores with detailed feedback
 */

import type {
  GstUserAnswers, GstCorrectAnswers, GstScoreBreakdown,
  GstAssessmentResult, Mistake,
} from '../../types';

const WEIGHTS = {
  supplyReporting: 25,
  taxCalculation: 30,
  itcReconciliation: 25,
  taxPayment: 10,
  compliance: 10,
};

function getGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

function scoreSupplyReporting(
  userSupplies: GstUserAnswers['outwardSupplies'],
  correctSupplies: GstCorrectAnswers['outwardSupplies'],
  mistakes: Mistake[],
): number {
  if (correctSupplies.length === 0) return 100;
  let correct = 0;
  const userInvoiceMap = new Map(userSupplies.map(s => [s.invoiceNumber, s]));

  for (const correctSupply of correctSupplies) {
    const userSupply = userInvoiceMap.get(correctSupply.invoiceNumber);
    if (!userSupply) {
      mistakes.push({
        field: `Invoice ${correctSupply.invoiceNumber}`,
        userAnswer: 'Not reported',
        correctAnswer: `${correctSupply.recipientName} - ₹${correctSupply.taxableValue}`,
        explanation: `Invoice ${correctSupply.invoiceNumber} was not reported in outward supplies. All taxable supplies must be reported in GSTR-1.`,
        category: 'Supply Reporting',
        severity: 'HIGH',
        articleSlug: 'gst-registration-guide',
      });
      continue;
    }

    let isCorrect = true;
    if (Math.abs(userSupply.taxableValue - correctSupply.taxableValue) > 1) {
      mistakes.push({
        field: `Invoice ${correctSupply.invoiceNumber} - Taxable Value`,
        userAnswer: `₹${userSupply.taxableValue}`,
        correctAnswer: `₹${correctSupply.taxableValue}`,
        explanation: `Taxable value mismatch for invoice ${correctSupply.invoiceNumber}. Ensure correct valuation excluding GST.`,
        category: 'Supply Reporting',
        severity: 'MEDIUM',
        articleSlug: 'gst-supply valuation',
      });
      isCorrect = false;
    }
    if (userSupply.isInterState !== correctSupply.isInterState) {
      mistakes.push({
        field: `Invoice ${correctSupply.invoiceNumber} - Supply Type`,
        userAnswer: userSupply.isInterState ? 'Inter-state (IGST)' : 'Intra-state (CGST+SGST)',
        correctAnswer: correctSupply.isInterState ? 'Inter-state (IGST)' : 'Intra-state (CGST+SGST)',
        explanation: `Place of supply determines whether IGST or CGST+SGST applies. Check recipient GSTIN state code.`,
        category: 'Supply Reporting',
        severity: 'HIGH',
        articleSlug: 'igst-vs-cgst-sgst',
      });
      isCorrect = false;
    }
    if (userSupply.supplyType !== correctSupply.supplyType) {
      mistakes.push({
        field: `Invoice ${correctSupply.invoiceNumber} - Supply Category`,
        userAnswer: userSupply.supplyType,
        correctAnswer: correctSupply.supplyType,
        explanation: `Supply type classification affects reporting section. B2B requires recipient GSTIN, B2C does not.`,
        category: 'Supply Reporting',
        severity: 'MEDIUM',
        articleSlug: 'b2b-vs-b2c-supply',
      });
      isCorrect = false;
    }
    if (isCorrect) correct++;
  }

  return Math.round((correct / correctSupplies.length) * 100);
}

function scoreTaxCalculation(
  userLiability: GstUserAnswers['taxLiability'],
  correctLiability: GstCorrectAnswers['taxLiability'],
  mistakes: Mistake[],
): number {
  let score = 100;
  const fields: Array<{ key: keyof typeof userLiability; label: string }> = [
    { key: 'totalTaxableValue', label: 'Total Taxable Value' },
    { key: 'totalCgst', label: 'CGST' },
    { key: 'totalSgst', label: 'SGST' },
    { key: 'totalIgst', label: 'IGST' },
    { key: 'totalCess', label: 'Cess' },
    { key: 'totalTax', label: 'Total Tax' },
  ];

  for (const field of fields) {
    const userVal = userLiability[field.key] as number;
    const correctVal = correctLiability[field.key] as number;
    if (correctVal === 0) {
      if (userVal !== 0) {
        mistakes.push({
          field: `Tax Calculation - ${field.label}`,
          userAnswer: `₹${userVal}`,
          correctAnswer: '₹0',
          explanation: `${field.label} should be zero. Check if supplies exist in this category.`,
          category: 'Tax Calculation',
          severity: 'MEDIUM',
          articleSlug: 'gst-tax-calculation',
        });
        score -= 15;
      }
      continue;
    }
    const deviation = Math.abs(userVal - correctVal) / correctVal;
    if (deviation > 0.02) {
      mistakes.push({
        field: `Tax Calculation - ${field.label}`,
        userAnswer: `₹${userVal}`,
        correctAnswer: `₹${correctVal}`,
        explanation: `${field.label} is off by ${Math.round(deviation * 100)}%. Verify GST rates and taxable values. Tax = Taxable Value × Rate/100.`,
        category: 'Tax Calculation',
        severity: deviation > 0.1 ? 'HIGH' : 'MEDIUM',
        articleSlug: 'gst-tax-calculation',
      });
      score -= deviation > 0.1 ? 25 : 10;
    }
  }

  return Math.max(0, score);
}

function scoreItcReconciliation(
  userItc: GstUserAnswers['itcClaimed'],
  correctItc: GstCorrectAnswers['itcClaimed'],
  reconciliation: GstCorrectAnswers['itcReconciliation'],
  mistakes: Mistake[],
): number {
  let score = 100;

  const fields: Array<{ key: keyof typeof userItc; label: string }> = [
    { key: 'cgstCredit', label: 'CGST Credit' },
    { key: 'sgstCredit', label: 'SGST Credit' },
    { key: 'igstCredit', label: 'IGST Credit' },
    { key: 'cessCredit', label: 'Cess Credit' },
  ];

  for (const field of fields) {
    const userVal = userItc[field.key] as number;
    const correctVal = correctItc[field.key] as number;
    if (correctVal === 0) continue;
    const deviation = Math.abs(userVal - correctVal) / correctVal;
    if (deviation > 0.02) {
      mistakes.push({
        field: `ITC - ${field.label}`,
        userAnswer: `₹${userVal}`,
        correctAnswer: `₹${correctVal}`,
        explanation: `${field.label} mismatch. ITC is based on invoices received and uploaded. Check eligible vs ineligible ITC.`,
        category: 'ITC Reconciliation',
        severity: deviation > 0.1 ? 'HIGH' : 'MEDIUM',
        articleSlug: 'itc-eligibility-guide',
      });
      score -= deviation > 0.1 ? 20 : 10;
    }
  }

  // Check ITC reconciliation
  const userTotalItc = userItc.itcAvailable;
  const correctTotalItc = reconciliation.totalItcAvailable;
  if (Math.abs(userTotalItc - correctTotalItc) > 100) {
    mistakes.push({
      field: 'ITC Reconciliation',
      userAnswer: `₹${userTotalItc}`,
      correctAnswer: `₹${correctTotalItc}`,
      explanation: `Total ITC does not match. Ensure all eligible purchases are included and ineligible ITC is excluded (blocked credits under Section 17(5)).`,
      category: 'ITC Reconciliation',
      severity: 'HIGH',
      articleSlug: 'itc-eligibility-guide',
    });
    score -= 20;
  }

  return Math.max(0, score);
}

function scoreTaxPayment(
  userPayment: GstUserAnswers['taxPaid'],
  correctPayment: GstCorrectAnswers['taxPaid'],
  mistakes: Mistake[],
): number {
  let score = 100;
  const fields: Array<{ key: keyof typeof userPayment; label: string }> = [
    { key: 'cgstPaid', label: 'CGST Paid' },
    { key: 'sgstPaid', label: 'SGST Paid' },
    { key: 'igstPaid', label: 'IGST Paid' },
    { key: 'cessPaid', label: 'Cess Paid' },
    { key: 'netTaxPayable', label: 'Net Tax Payable' },
  ];

  for (const field of fields) {
    const userVal = userPayment[field.key] as number;
    const correctVal = correctPayment[field.key] as number;
    if (Math.abs(userVal - correctVal) > 100) {
      mistakes.push({
        field: `Tax Payment - ${field.label}`,
        userAnswer: `₹${userVal}`,
        correctAnswer: `₹${correctVal}`,
        explanation: `${field.label} mismatch. Net tax = Total liability - ITC utilized - TDS deducted. Check ITC utilization order (IGST first, then CGST/SGST).`,
        category: 'Tax Payment',
        severity: 'MEDIUM',
        articleSlug: 'gst-payment-guide',
      });
      score -= 15;
    }
  }

  return Math.max(0, score);
}

function scoreCompliance(
  userAnswers: GstUserAnswers,
  correctAnswers: GstCorrectAnswers,
  mistakes: Mistake[],
): number {
  let score = 100;

  // Check if all supplies have HSN codes
  const missingHsn = userAnswers.outwardSupplies.filter(s => !s.hsnCode || s.hsnCode === '');
  if (missingHsn.length > 0) {
    mistakes.push({
      field: 'HSN Code Compliance',
      userAnswer: `${missingHsn.length} supplies without HSN`,
      correctAnswer: 'All supplies must have HSN/SAC code',
      explanation: `HSN/SAC codes are mandatory for all supplies. For turnover > ₹5Cr, 6-digit HSN is required. For B2B supplies, minimum 4-digit.`,
      category: 'Compliance',
      severity: 'HIGH',
      articleSlug: 'hsn-code-guide',
    });
    score -= 25;
  }

  // Check B2B supplies have recipient GSTIN
  const b2bWithoutGstin = userAnswers.outwardSupplies.filter(
    s => s.supplyType === 'B2B' && (!s.recipientGstin || s.recipientGstin === '')
  );
  if (b2bWithoutGstin.length > 0) {
    mistakes.push({
      field: 'B2B GSTIN Compliance',
      userAnswer: `${b2bWithoutGstin.length} B2B supplies without GSTIN`,
      correctAnswer: 'All B2B supplies must have recipient GSTIN',
      explanation: `B2B supplies require recipient GSTIN for ITC eligibility to the recipient. Missing GSTIN makes it a B2C supply.`,
      category: 'Compliance',
      severity: 'MEDIUM',
      articleSlug: 'b2b-vs-b2c-supply',
    });
    score -= 20;
  }

  // Check invoice numbering
  const invoiceNumbers = userAnswers.outwardSupplies.map(s => s.invoiceNumber);
  const duplicateInvoices = invoiceNumbers.filter((inv, idx) => invoiceNumbers.indexOf(inv) !== idx);
  if (duplicateInvoices.length > 0) {
    mistakes.push({
      field: 'Invoice Number Compliance',
      userAnswer: `${duplicateInvoices.length} duplicate invoices`,
      correctAnswer: 'All invoice numbers must be unique',
      explanation: `Duplicate invoice numbers can lead to tax calculation errors and audit issues. Maintain sequential, unique invoice numbering.`,
      category: 'Compliance',
      severity: 'LOW',
      articleSlug: 'gst-invoice-guide',
    });
    score -= 10;
  }

  return Math.max(0, score);
}

// ─── Main GST Assessment Function ──────────────────────────────────────────

export function assessGstAttempt(
  userAnswers: GstUserAnswers,
  correctAnswers: GstCorrectAnswers,
): GstAssessmentResult {
  const mistakes: Mistake[] = [];

  const supplyScore = scoreSupplyReporting(userAnswers.outwardSupplies, correctAnswers.outwardSupplies, mistakes);
  const taxScore = scoreTaxCalculation(userAnswers.taxLiability, correctAnswers.taxLiability, mistakes);
  const itcScore = scoreItcReconciliation(userAnswers.itcClaimed, correctAnswers.itcClaimed, correctAnswers.itcReconciliation, mistakes);
  const paymentScore = scoreTaxPayment(userAnswers.taxPaid, correctAnswers.taxPaid, mistakes);
  const complianceScore = scoreCompliance(userAnswers, correctAnswers, mistakes);

  const totalScore = Math.round(
    (supplyScore * WEIGHTS.supplyReporting +
      taxScore * WEIGHTS.taxCalculation +
      itcScore * WEIGHTS.itcReconciliation +
      paymentScore * WEIGHTS.taxPayment +
      complianceScore * WEIGHTS.compliance) / 100,
  );

  const scoreBreakdown: GstScoreBreakdown = {
    supplyReporting: { score: supplyScore, maxScore: 100, weight: WEIGHTS.supplyReporting },
    taxCalculation: { score: taxScore, maxScore: 100, weight: WEIGHTS.taxCalculation },
    itcReconciliation: { score: itcScore, maxScore: 100, weight: WEIGHTS.itcReconciliation },
    taxPayment: { score: paymentScore, maxScore: 100, weight: WEIGHTS.taxPayment },
    compliance: { score: complianceScore, maxScore: 100, weight: WEIGHTS.compliance },
    totalScore,
    grade: getGrade(totalScore),
  };

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (supplyScore >= 80) strengths.push('Supply Reporting');
  else improvements.push('Supply Reporting');

  if (taxScore >= 80) strengths.push('Tax Calculation');
  else improvements.push('Tax Calculation');

  if (itcScore >= 80) strengths.push('ITC Reconciliation');
  else improvements.push('ITC Reconciliation');

  if (paymentScore >= 80) strengths.push('Tax Payment');
  else improvements.push('Tax Payment');

  if (complianceScore >= 80) strengths.push('Compliance');
  else improvements.push('Compliance');

  const articleSlugs = [...new Set(mistakes.filter(m => m.articleSlug).map(m => m.articleSlug as string))];

  const xpEarned = Math.round(totalScore * 2);

  return {
    scoreBreakdown,
    mistakes,
    strengths,
    improvements,
    recommendedArticles: articleSlugs,
    xpEarned,
  };
}
