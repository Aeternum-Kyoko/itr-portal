/**
 * GST Calculation & Filing Engine
 * Supports GSTR-1, GSTR-3B, GSTR-4, GSTR-9, GSTR-9C
 * 
 * Key Features:
 * - Outward supply tax calculation (CGST/SGST/IGST)
 * - Input Tax Credit (ITC) computation and reconciliation
 * - Inter-state vs Intra-state tax determination
 * - Reverse Charge Mechanism (RCM)
 * - Composition scheme (GSTR-4)
 * - Annual return (GSTR-9)
 * - Reconciliation statement (GSTR-9C)
 */

import type {
  GstSupply, GstPurchase, GstInputTaxCredit,
  GstTaxLiability, GstTaxPayment, GstReturnTypeEnum,
} from '../../types';

// ─── GST Rate Definitions ──────────────────────────────────────────────────

export const GST_RATES = {
  // Standard rate slabs
  RATES: [0, 0.25, 0.5, 1, 1.5, 3, 5, 7.5, 12, 18, 28],
  
  // Common HSN/SAC codes with rates
  COMMON_HSN: {
    '0101': { description: 'Live animals', rate: 0 },
    '1006': { description: 'Rice', rate: 0 },
    '1701': { description: 'Sugar', rate: 5 },
    '2106': { description: 'Food preparations', rate: 18 },
    '3004': { description: 'Medicines', rate: 12 },
    '6109': { description: 'T-shirts, singlets', rate: 5 },
    '8471': { description: 'Computers/Laptops', rate: 18 },
    '8517': { description: 'Mobile phones', rate: 18 },
    '8703': { description: 'Motor cars', rate: 28 },
    '9983': { description: 'IT/ITeS services', rate: 18 },
    '9973': { description: 'Financial services', rate: 18 },
    '9985': { description: 'Consulting services', rate: 18 },
  } as Record<string, { description: string; rate: number }>,
  
  // Composition scheme rates
  COMPOSITION: {
    MANUFACTURER_TRADER: 0.01,    // 1% (0.5% CGST + 0.5% SGST)
    RESTAURANT: 0.005,            // 0.5% (0.25% CGST + 0.25% SGST)
    SERVICE_PROVIDER: 0.06,       // 6% (3% CGST + 3% SGST)
  },
  
  // Cess rates on specific goods
  CESS: {
    PAN_MASALA: 60,
    TOBACCO: 290,
    AERATED_WATER: 12,
    LUXURY_CARS: 15,
  },
} as const;

// ─── GSTR Return Type Definitions ──────────────────────────────────────────

export const GST_RETURN_TYPES: Record<GstReturnTypeEnum, {
  title: string;
  description: string;
  frequency: string;
  dueDate: string;
  whoShouldFile: string;
  keySections: string[];
}> = {
  GSTR_1: {
    title: 'GSTR-1',
    description: 'Outward supplies return - details of all outward supplies made',
    frequency: 'Monthly (or Quarterly for QRMP)',
    dueDate: '11th of next month',
    whoShouldFile: 'All regular registered taxpayers',
    keySections: ['B2B Invoices', 'B2C Invoices', 'Export Invoices', 'Credit/Debit Notes', 'HSN Summary', 'RCM Supplies'],
  },
  GSTR_3B: {
    title: 'GSTR-3B',
    description: 'Monthly summary return - tax liability and ITC declaration',
    frequency: 'Monthly',
    dueDate: '20th of next month',
    whoShouldFile: 'All regular registered taxpayers',
    keySections: ['Outward Supplies (3.1)', 'ITC (4)', 'Tax Paid (5)', 'RCM (3.1.d)', 'Reverse Charge'],
  },
  GSTR_4: {
    title: 'GSTR-4',
    description: 'Annual return for composition scheme dealers',
    frequency: 'Annually (FY)',
    dueDate: '30th April after FY end',
    whoShouldFile: 'Composition scheme taxpayers (Section 10)',
    keySections: ['Details of Supplies', 'Tax Payable', 'ITC Reversed', 'Composition Tax Paid'],
  },
  GSTR_9: {
    title: 'GSTR-9',
    description: 'Annual return - consolidation of all monthly/quarterly returns',
    frequency: 'Annually (FY)',
    dueDate: '31st December after FY end',
    whoShouldFile: 'Regular taxpayers with turnover > ₹2Cr',
    keySections: ['Details of Outward Supplies', 'Details of Inward Supplies', 'ITC Details', 'Tax Paid Details', 'Other Information'],
  },
  GSTR_9C: {
    title: 'GSTR-9C',
    description: 'Reconciliation statement - self-certified reconciliation with audited financials',
    frequency: 'Annually (FY)',
    dueDate: '31st December after FY end',
    whoShouldFile: 'Taxpayers with turnover > ₹5Cr (with audit)',
    keySections: ['Turnover Reconciliation', 'Tax Payable Reconciliation', 'ITC Reconciliation', 'Auditor Details', 'Additional Reporting'],
  },
};

// ─── Tax Calculation Helpers ───────────────────────────────────────────────

function calculateTaxForSupply(supply: GstSupply): {
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  totalTax: number;
} {
  const taxableValue = supply.taxableValue;
  if (supply.isInterState) {
    const igst = Math.round(taxableValue * (supply.igstRate / 100) * 100) / 100;
    const cess = Math.round(taxableValue * (supply.cessRate / 100) * 100) / 100;
    return { cgst: 0, sgst: 0, igst, cess, totalTax: igst + cess };
  } else {
    const cgst = Math.round(taxableValue * (supply.cgstRate / 100) * 100) / 100;
    const sgst = Math.round(taxableValue * (supply.sgstRate / 100) * 100) / 100;
    const cess = Math.round(taxableValue * (supply.cessRate / 100) * 100) / 100;
    return { cgst, sgst, igst: 0, cess, totalTax: cgst + sgst + cess };
  }
}

function calculateTaxForPurchase(purchase: GstPurchase): {
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  totalTax: number;
} {
  const taxableValue = purchase.taxableValue;
  if (purchase.isInterState) {
    const igst = Math.round(taxableValue * (purchase.igstRate / 100) * 100) / 100;
    const cess = Math.round(taxableValue * (purchase.cessRate / 100) * 100) / 100;
    return { cgst: 0, sgst: 0, igst, cess, totalTax: igst + cess };
  } else {
    const cgst = Math.round(taxableValue * (purchase.cgstRate / 100) * 100) / 100;
    const sgst = Math.round(taxableValue * (purchase.sgstRate / 100) * 100) / 100;
    const cess = Math.round(taxableValue * (purchase.cessRate / 100) * 100) / 100;
    return { cgst, sgst, igst: 0, cess, totalTax: cgst + sgst + cess };
  }
}

// ─── GSTR-1: Outward Supplies Calculation ──────────────────────────────────

export function calculateGstr1(supplies: GstSupply[]): {
  b2bSupplies: GstSupply[];
  b2cSupplies: GstSupply[];
  exportSupplies: GstSupply[];
  rcmSupplies: GstSupply[];
  hsnSummary: Array<{ hsnCode: string; description: string; taxableValue: number; totalTax: number; count: number }>;
  totalTaxableValue: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalCess: number;
  totalTax: number;
} {
  const b2bSupplies = supplies.filter(s => s.supplyType === 'B2B');
  const b2cSupplies = supplies.filter(s => s.supplyType === 'B2C');
  const exportSupplies = supplies.filter(s => s.supplyType === 'EXPORT');
  const rcmSupplies = supplies.filter(s => s.supplyType === 'RCM');

  let totalTaxableValue = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;
  let totalCess = 0;

  const hsnMap = new Map<string, { hsnCode: string; description: string; taxableValue: number; totalTax: number; count: number }>();

  for (const supply of supplies) {
    const tax = calculateTaxForSupply(supply);
    totalTaxableValue += supply.taxableValue;
    totalCgst += tax.cgst;
    totalSgst += tax.sgst;
    totalIgst += tax.igst;
    totalCess += tax.cess;

    const existing = hsnMap.get(supply.hsnCode);
    if (existing) {
      existing.taxableValue += supply.taxableValue;
      existing.totalTax += tax.totalTax;
      existing.count += 1;
    } else {
      hsnMap.set(supply.hsnCode, {
        hsnCode: supply.hsnCode,
        description: supply.description,
        taxableValue: supply.taxableValue,
        totalTax: tax.totalTax,
        count: 1,
      });
    }
  }

  return {
    b2bSupplies,
    b2cSupplies,
    exportSupplies,
    rcmSupplies,
    hsnSummary: Array.from(hsnMap.values()),
    totalTaxableValue: Math.round(totalTaxableValue * 100) / 100,
    totalCgst: Math.round(totalCgst * 100) / 100,
    totalSgst: Math.round(totalSgst * 100) / 100,
    totalIgst: Math.round(totalIgst * 100) / 100,
    totalCess: Math.round(totalCess * 100) / 100,
    totalTax: Math.round((totalCgst + totalSgst + totalIgst + totalCess) * 100) / 100,
  };
}

// ─── ITC Calculation ───────────────────────────────────────────────────────

export function calculateITC(purchases: GstPurchase[]): {
  totalCgstCredit: number;
  totalSgstCredit: number;
  totalIgstCredit: number;
  totalCessCredit: number;
  totalItcAvailable: number;
  eligibleItc: number;
  ineligibleItc: number;
  rcmItc: number;
} {
  let totalCgstCredit = 0;
  let totalSgstCredit = 0;
  let totalIgstCredit = 0;
  let totalCessCredit = 0;
  let ineligibleItc = 0;
  let rcmItc = 0;

  for (const purchase of purchases) {
    const tax = calculateTaxForPurchase(purchase);

    if (!purchase.itcEligible) {
      ineligibleItc += tax.totalTax;
      continue;
    }

    totalCgstCredit += tax.cgst;
    totalSgstCredit += tax.sgst;
    totalIgstCredit += tax.igst;
    totalCessCredit += tax.cess;

    if (purchase.isReverseCharge) {
      rcmItc += tax.totalTax;
    }
  }

  const totalItcAvailable = totalCgstCredit + totalSgstCredit + totalIgstCredit + totalCessCredit;
  const eligibleItc = totalItcAvailable;

  return {
    totalCgstCredit: Math.round(totalCgstCredit * 100) / 100,
    totalSgstCredit: Math.round(totalSgstCredit * 100) / 100,
    totalIgstCredit: Math.round(totalIgstCredit * 100) / 100,
    totalCessCredit: Math.round(totalCessCredit * 100) / 100,
    totalItcAvailable: Math.round(totalItcAvailable * 100) / 100,
    eligibleItc: Math.round(eligibleItc * 100) / 100,
    ineligibleItc: Math.round(ineligibleItc * 100) / 100,
    rcmItc: Math.round(rcmItc * 100) / 100,
  };
}

// ─── GSTR-3B: Monthly Summary Return ───────────────────────────────────────

export function calculateGstr3B(
  outwardSupplies: GstSupply[],
  inwardSupplies: GstPurchase[],
  itcOpening: GstInputTaxCredit,
  tdsDeducted: number = 0,
): {
  outwardTaxLiability: GstTaxLiability;
  itcAvailable: ReturnType<typeof calculateITC>;
  itcUtilized: {
    igstUsed: number;
    cgstUsed: number;
    sgstUsed: number;
    cessUsed: number;
  };
  taxPayable: GstTaxPayment;
  itcClosing: GstInputTaxCredit;
  rcmLiability: number;
} {
  // Calculate outward supply tax liability
  const gstr1Result = calculateGstr1(outwardSupplies);
  const outwardTaxLiability: GstTaxLiability = {
    totalTaxableValue: gstr1Result.totalTaxableValue,
    totalCgst: gstr1Result.totalCgst,
    totalSgst: gstr1Result.totalSgst,
    totalIgst: gstr1Result.totalIgst,
    totalCess: gstr1Result.totalCess,
    totalTax: gstr1Result.totalTax,
  };

  // Calculate ITC from inward supplies
  const itcAvailable = calculateITC(inwardSupplies);

  // Add opening ITC
  const totalIgstCredit = itcAvailable.totalIgstCredit + itcOpening.igstCredit;
  const totalCgstCredit = itcAvailable.totalCgstCredit + itcOpening.cgstCredit;
  const totalSgstCredit = itcAvailable.totalSgstCredit + itcOpening.sgstCredit;
  const totalCessCredit = itcAvailable.totalCessCredit + itcOpening.cessCredit;

  // ITC Utilization Rules (CGST Rule 88A):
  // 1. First use IGST credit for IGST liability
  // 2. Then use IGST credit for CGST, then SGST
  // 3. Then use CGST credit for CGST, SGST credit for SGST
  // 4. Cess credit for cess liability

  let remainingIgst = totalIgstCredit;
  let remainingCgst = totalCgstCredit;
  let remainingSgst = totalSgstCredit;
  let remainingCess = totalCessCredit;

  // Pay IGST liability first
  let igstUsed = Math.min(remainingIgst, outwardTaxLiability.totalIgst);
  remainingIgst -= igstUsed;
  const igstLiabilityRemaining = outwardTaxLiability.totalIgst - igstUsed;

  // Use remaining IGST for CGST
  let cgstFromIgst = Math.min(remainingIgst, outwardTaxLiability.totalCgst);
  remainingIgst -= cgstFromIgst;
  let cgstUsed = Math.min(remainingCgst, outwardTaxLiability.totalCgst - cgstFromIgst);
  remainingCgst -= cgstUsed;
  const cgstLiabilityRemaining = outwardTaxLiability.totalCgst - cgstFromIgst - cgstUsed;

  // Use remaining IGST for SGST
  let sgstFromIgst = Math.min(remainingIgst, outwardTaxLiability.totalSgst);
  remainingIgst -= sgstFromIgst;
  let sgstUsed = Math.min(remainingSgst, outwardTaxLiability.totalSgst - sgstFromIgst);
  remainingSgst -= sgstUsed;
  const sgstLiabilityRemaining = outwardTaxLiability.totalSgst - sgstFromIgst - sgstUsed;

  // Cess
  let cessUsed = Math.min(remainingCess, outwardTaxLiability.totalCess);
  remainingCess -= cessUsed;
  const cessLiabilityRemaining = outwardTaxLiability.totalCess - cessUsed;

  // If IGST liability remains, try CGST then SGST (cross-utilization not allowed for IGST)
  // Actually IGST can be paid using CGST+SGST equally
  if (igstLiabilityRemaining > 0) {
    const halfFromCgst = Math.min(remainingCgst, igstLiabilityRemaining / 2);
    const halfFromSgst = Math.min(remainingSgst, igstLiabilityRemaining / 2);
    cgstUsed += halfFromCgst;
    sgstUsed += halfFromSgst;
    remainingCgst -= halfFromCgst;
    remainingSgst -= halfFromSgst;
  }

  const totalItcUtilized = igstUsed + cgstUsed + sgstUsed + cessUsed;
  const totalLiability = outwardTaxLiability.totalTax;
  const netTaxPayable = Math.max(0, Math.round((totalLiability - totalItcUtilized - tdsDeducted) * 100) / 100);

  // RCM liability
  const rcmSupplies = outwardSupplies.filter(s => s.supplyType === 'RCM');
  const rcmLiability = rcmSupplies.reduce((sum, s) => {
    const tax = calculateTaxForSupply(s);
    return sum + tax.totalTax;
  }, 0);

  const itcClosing: GstInputTaxCredit = {
    cgstCredit: Math.round(remainingCgst * 100) / 100,
    sgstCredit: Math.round(remainingSgst * 100) / 100,
    igstCredit: Math.round(remainingIgst * 100) / 100,
    cessCredit: Math.round(remainingCess * 100) / 100,
    itcAvailable: Math.round((remainingCgst + remainingSgst + remainingIgst + remainingCess) * 100) / 100,
    itcUtilized: Math.round(totalItcUtilized * 100) / 100,
    itcReversed: 0,
    itcCarriedForward: Math.round((remainingCgst + remainingSgst + remainingIgst + remainingCess) * 100) / 100,
  };

  return {
    outwardTaxLiability,
    itcAvailable,
    itcUtilized: {
      igstUsed: Math.round(igstUsed * 100) / 100,
      cgstUsed: Math.round(cgstUsed * 100) / 100,
      sgstUsed: Math.round(sgstUsed * 100) / 100,
      cessUsed: Math.round(cessUsed * 100) / 100,
    },
    taxPayable: {
      cgstPaid: Math.round(cgstLiabilityRemaining * 100) / 100,
      sgstPaid: Math.round(sgstLiabilityRemaining * 100) / 100,
      igstPaid: Math.round(Math.max(0, igstLiabilityRemaining) * 100) / 100,
      cessPaid: Math.round(cessLiabilityRemaining * 100) / 100,
      totalPaid: Math.round((cgstLiabilityRemaining + sgstLiabilityRemaining + Math.max(0, igstLiabilityRemaining) + cessLiabilityRemaining) * 100) / 100,
      tdsDeducted,
      netTaxPayable,
    },
    itcClosing,
    rcmLiability: Math.round(rcmLiability * 100) / 100,
  };
}

// ─── GSTR-4: Composition Scheme Annual Return ──────────────────────────────

export function calculateGstr4(
  supplies: GstSupply[],
  compositionType: 'MANUFACTURER_TRADER' | 'RESTAURANT' | 'SERVICE_PROVIDER',
  totalTurnover: number,
): {
  compositionTaxRate: number;
  compositionTaxPayable: number;
  totalTaxableValue: number;
  exemptSupplies: number;
  rcmSupplies: number;
  totalTaxPaid: number;
} {
  const rate = GST_RATES.COMPOSITION[compositionType];
  const compositionTaxPayable = Math.round(totalTurnover * rate * 100) / 100;

  const totalTaxableValue = supplies.reduce((sum, s) => sum + s.taxableValue, 0);
  const exemptSupplies = supplies.filter(s => s.cgstRate === 0 && s.sgstRate === 0 && s.igstRate === 0).reduce((sum, s) => sum + s.taxableValue, 0);
  const rcmSupplies = supplies.filter(s => s.supplyType === 'RCM').reduce((sum, s) => sum + s.taxableValue, 0);

  return {
    compositionTaxRate: rate,
    compositionTaxPayable,
    totalTaxableValue: Math.round(totalTaxableValue * 100) / 100,
    exemptSupplies: Math.round(exemptSupplies * 100) / 100,
    rcmSupplies: Math.round(rcmSupplies * 100) / 100,
    totalTaxPaid: compositionTaxPayable,
  };
}

// ─── GSTR-9: Annual Return Consolidation ───────────────────────────────────

export function calculateGstr9(
  monthlyReturns: Array<{
    outwardTaxLiability: GstTaxLiability;
    itcAvailable: ReturnType<typeof calculateITC>;
    taxPaid: GstTaxPayment;
  }>,
): {
  totalOutwardSupplies: GstTaxLiability;
  totalItc: ReturnType<typeof calculateITC>;
  totalTaxPaid: GstTaxPayment;
  annualTurnover: number;
  itcReversed: number;
} {
  const totalOutwardSupplies: GstTaxLiability = {
    totalTaxableValue: 0,
    totalCgst: 0,
    totalSgst: 0,
    totalIgst: 0,
    totalCess: 0,
    totalTax: 0,
  };
  const totalItc = {
    totalCgstCredit: 0,
    totalSgstCredit: 0,
    totalIgstCredit: 0,
    totalCessCredit: 0,
    totalItcAvailable: 0,
    eligibleItc: 0,
    ineligibleItc: 0,
    rcmItc: 0,
  };
  const totalTaxPaid: GstTaxPayment = {
    cgstPaid: 0,
    sgstPaid: 0,
    igstPaid: 0,
    cessPaid: 0,
    totalPaid: 0,
    tdsDeducted: 0,
    netTaxPayable: 0,
  };

  for (const month of monthlyReturns) {
    totalOutwardSupplies.totalTaxableValue += month.outwardTaxLiability.totalTaxableValue;
    totalOutwardSupplies.totalCgst += month.outwardTaxLiability.totalCgst;
    totalOutwardSupplies.totalSgst += month.outwardTaxLiability.totalSgst;
    totalOutwardSupplies.totalIgst += month.outwardTaxLiability.totalIgst;
    totalOutwardSupplies.totalCess += month.outwardTaxLiability.totalCess;
    totalOutwardSupplies.totalTax += month.outwardTaxLiability.totalTax;

    totalItc.totalCgstCredit += month.itcAvailable.totalCgstCredit;
    totalItc.totalSgstCredit += month.itcAvailable.totalSgstCredit;
    totalItc.totalIgstCredit += month.itcAvailable.totalIgstCredit;
    totalItc.totalCessCredit += month.itcAvailable.totalCessCredit;
    totalItc.totalItcAvailable += month.itcAvailable.totalItcAvailable;
    totalItc.eligibleItc += month.itcAvailable.eligibleItc;
    totalItc.ineligibleItc += month.itcAvailable.ineligibleItc;
    totalItc.rcmItc += month.itcAvailable.rcmItc;

    totalTaxPaid.cgstPaid += month.taxPaid.cgstPaid;
    totalTaxPaid.sgstPaid += month.taxPaid.sgstPaid;
    totalTaxPaid.igstPaid += month.taxPaid.igstPaid;
    totalTaxPaid.cessPaid += month.taxPaid.cessPaid;
    totalTaxPaid.totalPaid += month.taxPaid.totalPaid;
    totalTaxPaid.tdsDeducted += month.taxPaid.tdsDeducted;
    totalTaxPaid.netTaxPayable += month.taxPaid.netTaxPayable;
  }

  // Round all values
  const round = (n: number) => Math.round(n * 100) / 100;
  totalOutwardSupplies.totalTaxableValue = round(totalOutwardSupplies.totalTaxableValue);
  totalOutwardSupplies.totalCgst = round(totalOutwardSupplies.totalCgst);
  totalOutwardSupplies.totalSgst = round(totalOutwardSupplies.totalSgst);
  totalOutwardSupplies.totalIgst = round(totalOutwardSupplies.totalIgst);
  totalOutwardSupplies.totalCess = round(totalOutwardSupplies.totalCess);
  totalOutwardSupplies.totalTax = round(totalOutwardSupplies.totalTax);

  totalTaxPaid.cgstPaid = round(totalTaxPaid.cgstPaid);
  totalTaxPaid.sgstPaid = round(totalTaxPaid.sgstPaid);
  totalTaxPaid.igstPaid = round(totalTaxPaid.igstPaid);
  totalTaxPaid.cessPaid = round(totalTaxPaid.cessPaid);
  totalTaxPaid.totalPaid = round(totalTaxPaid.totalPaid);
  totalTaxPaid.netTaxPayable = round(totalTaxPaid.netTaxPayable);

  return {
    totalOutwardSupplies,
    totalItc: {
      totalCgstCredit: round(totalItc.totalCgstCredit),
      totalSgstCredit: round(totalItc.totalSgstCredit),
      totalIgstCredit: round(totalItc.totalIgstCredit),
      totalCessCredit: round(totalItc.totalCessCredit),
      totalItcAvailable: round(totalItc.totalItcAvailable),
      eligibleItc: round(totalItc.eligibleItc),
      ineligibleItc: round(totalItc.ineligibleItc),
      rcmItc: round(totalItc.rcmItc),
    },
    totalTaxPaid,
    annualTurnover: totalOutwardSupplies.totalTaxableValue,
    itcReversed: round(totalItc.ineligibleItc),
  };
}

// ─── GSTR-9C: Reconciliation Statement ─────────────────────────────────────

export function calculateGstr9C(
  gstr9Data: ReturnType<typeof calculateGstr9>,
  auditedTurnover: number,
  auditedTaxLiability: number,
  auditedItc: number,
): {
  turnoverReconciliation: {
    gstr9Turnover: number;
    auditedTurnover: number;
    difference: number;
    isReconciled: boolean;
  };
  taxReconciliation: {
    gstr9Tax: number;
    auditedTax: number;
    difference: number;
    isReconciled: boolean;
  };
  itcReconciliation: {
    gstr9Itc: number;
    auditedItc: number;
    difference: number;
    isReconciled: boolean;
  };
  overallReconciled: boolean;
  observations: string[];
} {
  const turnoverDiff = Math.round((gstr9Data.annualTurnover - auditedTurnover) * 100) / 100;
  const taxDiff = Math.round((gstr9Data.totalOutwardSupplies.totalTax - auditedTaxLiability) * 100) / 100;
  const itcDiff = Math.round((gstr9Data.totalItc.eligibleItc - auditedItc) * 100) / 100;

  const observations: string[] = [];
  if (Math.abs(turnoverDiff) > 100) observations.push(`Turnover mismatch of ₹${Math.abs(turnoverDiff).toLocaleString('en-IN')} between GSTR-9 and audited financials`);
  if (Math.abs(taxDiff) > 100) observations.push(`Tax liability mismatch of ₹${Math.abs(taxDiff).toLocaleString('en-IN')}`);
  if (Math.abs(itcDiff) > 100) observations.push(`ITC mismatch of ₹${Math.abs(itcDiff).toLocaleString('en-IN')} - check for ineligible ITC claims`);

  const turnoverReconciled = Math.abs(turnoverDiff) <= 100;
  const taxReconciled = Math.abs(taxDiff) <= 100;
  const itcReconciled = Math.abs(itcDiff) <= 100;

  return {
    turnoverReconciliation: {
      gstr9Turnover: gstr9Data.annualTurnover,
      auditedTurnover,
      difference: turnoverDiff,
      isReconciled: turnoverReconciled,
    },
    taxReconciliation: {
      gstr9Tax: gstr9Data.totalOutwardSupplies.totalTax,
      auditedTax: auditedTaxLiability,
      difference: taxDiff,
      isReconciled: taxReconciled,
    },
    itcReconciliation: {
      gstr9Itc: gstr9Data.totalItc.eligibleItc,
      auditedItc,
      difference: itcDiff,
      isReconciled: itcReconciled,
    },
    overallReconciled: turnoverReconciled && taxReconciled && itcReconciled,
    observations,
  };
}

// ─── GST Registration Type Helper ──────────────────────────────────────────

export function getGstRegistrationTypes() {
  return {
    REGULAR: {
      title: 'Regular Registration',
      description: 'Standard GST registration for businesses with turnover > ₹40L (₹20L for services)',
      returns: ['GSTR-1', 'GSTR-3B', 'GSTR-9', 'GSTR-9C (if turnover > ₹5Cr)'],
    },
    COMPOSITION: {
      title: 'Composition Scheme',
      description: 'Simplified scheme for small businesses with turnover ≤ ₹1.5Cr (₹75L for services)',
      returns: ['GSTR-4', 'CMP-08'],
      restrictions: ['No ITC claim', 'No inter-state sales', 'Cannot issue tax invoice'],
    },
    CASUAL: {
      title: 'Casual Taxable Person',
      description: 'For seasonal/occasional business operations',
      returns: ['GSTR-1', 'GSTR-3B'],
    },
    NON_RESIDENT: {
      title: 'Non-Resident Taxable Person',
      description: 'For foreign entities doing business in India',
      returns: ['GSTR-1', 'GSTR-3B'],
    },
    INPUT_SERVICE_DISTRIBUTOR: {
      title: 'Input Service Distributor (ISD)',
      description: 'Distributes input tax credit among units',
      returns: ['GSTR-6'],
    },
  };
}
