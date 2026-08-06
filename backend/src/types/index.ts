// ─── Shared Type Definitions ───────────────────────────────────────────────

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
  type?: 'STCG' | 'LTCG';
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
  section80EE?: number;
  section80EEA?: number;
  section80DD?: number;
  section80U?: number;
  section80DDB?: number;
  section80GG?: number;
  section80RRB?: number;
  section80QQB?: number;
  hraExemption?: number;
  ltaExemption?: number;
  employerNPSExemption?: number;
}

export interface BusinessIncome {
  type: 'PRESUMPTIVE_44AD' | 'PRESUMPTIVE_44ADA' | 'PRESUMPTIVE_44AE' | 'REGULAR';
  grossReceipts?: number;
  professionReceipts?: number;
  vehicleCount?: number;
  netProfit?: number;
  isEligibleFor44AD?: boolean;
}

export interface CapitalGainExemptionClaim {
  section: '54' | '54B' | '54D' | '54EC' | '54F' | '54G';
  amountReinvested: number;
  assetType: 'RESIDENTIAL_HOUSE' | 'AGRICULTURAL_LAND' | 'BONDS' | 'BUSINESS_ASSET';
}

export interface LossCarryForward {
  housePropertyLoss: number;
  speculativeBusinessLoss: number;
  nonSpeculativeBusinessLoss: number;
  stcgLoss: number;
  ltcgLoss: number;
  otherSourcesLoss: number;
}

export interface TaxInput {
  assessmentYear: 'AY_2024_25' | 'AY_2025_26' | 'AY_2026_27';
  regime: 'OLD' | 'NEW';
  age: number;
  salary?: SalaryIncome;
  houseProperty?: HousePropertyIncome;
  capitalGains?: CapitalGain[];
  capitalGainExemptions?: CapitalGainExemptionClaim[];
  otherSources?: OtherSourcesIncome;
  businessIncome?: BusinessIncome;
  deductions?: Deductions;
  lossesBroughtForward?: LossCarryForward;
  filingDate?: string;
  dueDate?: string;
  advanceTaxPaid?: { installments: number[]; totalPaid: number };
}

export interface AdvanceTaxInstallment {
  dueDate: string;
  percentage: number;
  amount: number;
  cumulativeAmount: number;
  paid: number;
  shortfall: number;
  interest234C: number;
}

export interface TaxBreakdown {
  grossSalary: number;
  hraExemption: number;
  ltaExemption: number;
  standardDeduction: number;
  professionalTax: number;
  employerNPSDeduction: number;
  netSalaryIncome: number;
  housePropertyIncome: number;
  businessIncome: number;
  presumptiveIncome: number;
  stcg: number;
  ltcg: number;
  ltcgExemption: number;
  taxableLTCG: number;
  capitalGainExemptions: number;
  otherSourcesIncome: number;
  grossTotalIncome: number;
  total80C: number;
  total80D: number;
  total80CCD1B: number;
  total80TTA: number;
  total80G: number;
  total80E: number;
  total80EE: number;
  total80EEA: number;
  total80DD: number;
  total80U: number;
  total80DDB: number;
  total80GG: number;
  totalDeductions: number;
  lossesSetOff: number;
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
  advanceTaxPaid: number;
  netTaxPayable: number;
  rebate87A: number;
  interest234A: number;
  interest234B: number;
  interest234C: number;
  penalty234F: number;
  totalInterestAndPenalty: number;
  finalTaxPayable: number;
  advanceTaxSchedule: AdvanceTaxInstallment[];
  lossesCarriedForward: LossCarryForward;
}

// ─── GST Types ──────────────────────────────────────────────────────────────

export type GstSupplyType = 'B2B' | 'B2C' | 'EXPORT' | 'RCM' | 'DEEMED_EXPORT';

export interface GstSupply {
  invoiceNumber: string;
  invoiceDate: string;
  recipientName: string;
  recipientGstin?: string;
  supplyType: GstSupplyType;
  isInterState: boolean;
  taxableValue: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  hsnCode: string;
  description: string;
  quantity: number;
  unit: string;
}

export interface GstPurchase {
  invoiceNumber: string;
  invoiceDate: string;
  supplierName: string;
  supplierGstin?: string;
  isInterState: boolean;
  taxableValue: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cessRate: number;
  hsnCode: string;
  description: string;
  isReverseCharge: boolean;
  itcEligible: boolean;
}

export interface GstInputTaxCredit {
  cgstCredit: number;
  sgstCredit: number;
  igstCredit: number;
  cessCredit: number;
  itcAvailable: number;
  itcUtilized: number;
  itcReversed: number;
  itcCarriedForward: number;
}

export interface GstReturnData {
  returnType: GstReturnTypeEnum;
  financialYear: string;
  taxPeriod: string; // e.g. "April 2024", "Q1 2024-25"
  outwardSupplies: GstSupply[];
  inwardSupplies: GstPurchase[];
  itcOpening: GstInputTaxCredit;
  itcClosing: GstInputTaxCredit;
  taxLiability: GstTaxLiability;
  taxPaid: GstTaxPayment;
}

export interface GstTaxLiability {
  totalTaxableValue: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalCess: number;
  totalTax: number;
}

export interface GstTaxPayment {
  cgstPaid: number;
  sgstPaid: number;
  igstPaid: number;
  cessPaid: number;
  totalPaid: number;
  tdsDeducted: number;
  netTaxPayable: number;
}

export type GstReturnTypeEnum = 'GSTR_1' | 'GSTR_3B' | 'GSTR_4' | 'GSTR_9' | 'GSTR_9C';

// ─── Assessment Types ───────────────────────────────────────────────────────

export interface DeductionClassification {
  [description: string]: string;
}

export interface UserAnswers {
  selectedIncomeSources: string[];
  incomeData: Record<string, unknown>;
  deductionClassification: DeductionClassification;
  selectedRegime: 'OLD' | 'NEW';
  calculatedTax: number;
  totalDeductions: number;
  quizScore?: number;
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

// ─── GST Assessment Types ───────────────────────────────────────────────────

export interface GstUserAnswers {
  outwardSupplies: GstSupply[];
  taxLiability: GstTaxLiability;
  itcClaimed: GstInputTaxCredit;
  taxPaid: GstTaxPayment;
}

export interface GstCorrectAnswers {
  outwardSupplies: GstSupply[];
  taxLiability: GstTaxLiability;
  itcClaimed: GstInputTaxCredit;
  taxPaid: GstTaxPayment;
  itcReconciliation: {
    totalItcAvailable: number;
    totalItcClaimed: number;
    reversedItc: number;
  };
}

export interface GstScoreBreakdown {
  supplyReporting: { score: number; maxScore: number; weight: number };
  taxCalculation: { score: number; maxScore: number; weight: number };
  itcReconciliation: { score: number; maxScore: number; weight: number };
  taxPayment: { score: number; maxScore: number; weight: number };
  compliance: { score: number; maxScore: number; weight: number };
  totalScore: number;
  grade: string;
}

export interface GstAssessmentResult {
  scoreBreakdown: GstScoreBreakdown;
  mistakes: Mistake[];
  strengths: string[];
  improvements: string[];
  recommendedArticles: string[];
  xpEarned: number;
}

// ─── Recommendation Types ───────────────────────────────────────────────────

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

export interface InvestmentInstrument {
  name: string;
  returns: string;
  lockIn: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  minAmount: number;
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

export interface RecommendationReport {
  totalPotentialSavings: number;
  currentTaxableIncome: number;
  optimizedTaxableIncome: number;
  recommendations: Recommendation[];
  topPriority: Recommendation[];
  learningInsights: string[];
  regimeAdvice: string;
}
