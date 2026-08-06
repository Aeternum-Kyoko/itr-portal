// ─── CAOS Shared Types / Contracts ──────────────────────────────────────────
// Importable by both frontend and backend to ensure type safety across the stack.

// ─── Auth ───────────────────────────────────────────────────────────────────

export type UserRole = 'STUDENT' | 'ADMIN';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  xp: number;
  level: number;
  streak: number;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthResponseDto {
  user: UserDto;
  accessToken: string;
}

export interface RegisterDto {
  email: string;
  name: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

// ─── Tax ────────────────────────────────────────────────────────────────────

export type AssessmentYear = 'AY_2024_25' | 'AY_2025_26' | 'AY_2026_27';
export type TaxRegime = 'OLD' | 'NEW';

export interface SalaryIncomeDto {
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

export interface HousePropertyIncomeDto {
  type: 'SELF_OCCUPIED' | 'LET_OUT';
  annualRent?: number;
  municipalTax?: number;
  homeLoanInterest?: number;
}

export interface CapitalGainDto {
  assetType: string;
  purchasePrice: number;
  salePrice: number;
  purchaseDate: string;
  saleDate: string;
  type?: 'STCG' | 'LTCG';
}

export interface DeductionsDto {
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

export interface TaxInputDto {
  assessmentYear: AssessmentYear;
  regime: TaxRegime;
  age: number;
  salary?: SalaryIncomeDto;
  houseProperty?: HousePropertyIncomeDto;
  capitalGains?: CapitalGainDto[];
  deductions?: DeductionsDto;
}

export interface TaxBreakdownDto {
  grossSalary: number;
  hraExemption: number;
  standardDeduction: number;
  professionalTax: number;
  netSalaryIncome: number;
  housePropertyIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  normalTax: number;
  totalTaxBeforeSurcharge: number;
  surcharge: number;
  totalTaxAfterSurcharge: number;
  cess: number;
  totalTaxLiability: number;
  tdsDeducted: number;
  netTaxPayable: number;
  rebate87A: number;
  finalTaxPayable: number;
}

export interface TaxCompareResultDto {
  old: TaxBreakdownDto;
  new: TaxBreakdownDto;
  recommended: TaxRegime;
  savings: number;
}

// ─── Practice / Attempts ─────────────────────────────────────────────────────

export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type AttemptStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';

export interface PracticeCaseDto {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  assessmentYear: AssessmentYear;
  category: 'ITR' | 'GST';
  points: number;
  tags: string[];
}

export interface PracticeAttemptDto {
  id: string;
  caseId: string;
  status: AttemptStatus;
  totalScore: number;
  createdAt: string;
  completedAt?: string;
}

export interface StartAttemptDto {
  caseId: string;
}

export interface SubmitAttemptDto {
  userAnswers: Record<string, unknown>;
  timeTaken?: number;
}

// ─── Quiz ───────────────────────────────────────────────────────────────────

export interface QuizAnswerDto {
  questionId: string;
  selectedAnswer: number;
  timeTakenSec?: number;
}

export interface QuizSubmitDto {
  answers: QuizAnswerDto[];
}

// ─── Challenge ──────────────────────────────────────────────────────────────

export interface ChallengeSubmitDto {
  challengeId: string;
  score: number;
  timeTakenSec?: number;
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  name: string;
  avatarUrl?: string;
  xp: number;
  level: number;
  streak: number;
}

// ─── User Stats ──────────────────────────────────────────────────────────────

export interface UserStatsDto {
  totalItrAttempts: number;
  completedItrAttempts: number;
  totalGstAttempts: number;
  completedGstAttempts: number;
  totalAttempts: number;
  avgScore: number;
  quizTotal: number;
  scoreHistory: { score: number; date: string }[];
  totalCaseStudyAttempts: number;
  completedCaseStudies: number;
  caseStudyAvgScore: number;
}

// ─── Recommendations ─────────────────────────────────────────────────────────

export interface RecommendationDto {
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
  isApplicable: boolean;
  regime: 'OLD' | 'BOTH';
}

export interface RecommendationReportDto {
  totalPotentialSavings: number;
  currentTaxableIncome: number;
  optimizedTaxableIncome: number;
  recommendations: RecommendationDto[];
  topPriority: RecommendationDto[];
  learningInsights: string[];
  regimeAdvice: string;
}

// ─── API Response Wrapper ────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown[];
}
