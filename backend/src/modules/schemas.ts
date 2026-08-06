import { z } from 'zod';

// ─── Auth Schemas ──────────────────────────────────────────────────────────
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name too long'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100, 'Password too long'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().optional(),
});

// ─── Attempt Schemas ────────────────────────────────────────────────────────
export const startAttemptSchema = z.object({
  caseId: z.string().min(1, 'Case ID required'),
});

export const saveAttemptSchema = z.object({
  userAnswers: z.record(z.unknown()).optional(),
  currentStep: z.number().int().min(0).optional(),
  timeTakenSeconds: z.number().int().min(0).optional(),
});

export const submitAttemptSchema = z.object({
  userAnswers: z.record(z.unknown()),
  timeTaken: z.number().int().min(0).optional(),
});

export const startGstAttemptSchema = z.object({
  caseId: z.string().min(1, 'Case ID required'),
});

export const submitGstAttemptSchema = z.object({
  userAnswers: z.record(z.unknown()),
  timeTaken: z.number().int().min(0).optional(),
});

// ─── Tax Schemas ──────────────────────────────────────────────────────────────
export const taxCalculateSchema = z.object({
  assessmentYear: z.enum(['AY_2024_25', 'AY_2025_26', 'AY_2026_27']),
  regime: z.enum(['OLD', 'NEW']),
  age: z.number().int().min(0).max(120),
  salary: z.object({
    annualCTC: z.number(),
    basicSalary: z.number(),
    hra: z.number().optional(),
    specialAllowance: z.number().optional(),
    bonus: z.number().optional(),
    lta: z.number().optional(),
    employerNPS: z.number().optional(),
    epfContribution: z.number().optional(),
    professionalTax: z.number().optional(),
    tdsDeducted: z.number().optional(),
    rentPaid: z.number().optional(),
    isMetroCity: z.boolean().optional(),
  }),
  deductions: z.record(z.number()).optional(),
  capitalGains: z.array(z.record(z.unknown())).optional(),
  houseProperty: z.record(z.unknown()).optional(),
  businessIncome: z.record(z.unknown()).optional(),
  otherSources: z.record(z.unknown()).optional(),
});

export const taxCompareSchema = taxCalculateSchema.omit({ regime: true });

// ─── Quiz Schemas ──────────────────────────────────────────────────────────────
export const quizSubmitSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().min(1),
    selectedAnswer: z.number().int().min(0),
    timeTakenSec: z.number().int().min(0).optional(),
  })).min(1, 'At least one answer required'),
});

// ─── Challenge Schemas ─────────────────────────────────────────────────────────
export const challengeSubmitSchema = z.object({
  challengeId: z.string().min(1, 'Challenge ID required'),
  score: z.number().int().min(0).max(100),
  timeTakenSec: z.number().int().min(0).optional(),
});

// ─── Recommendation Schemas ────────────────────────────────────────────────────
export const recommendationSchema = z.object({
  income: z.number().optional(),
  deductions: z.record(z.number()).optional(),
  regime: z.enum(['OLD', 'NEW']).optional(),
  age: z.number().int().min(0).max(120).optional(),
});

// ─── Report Schemas ────────────────────────────────────────────────────────────
export const reportGenerateSchema = z.object({
  attemptId: z.string().min(1, 'Attempt ID required'),
});

// ─── User Profile Schemas ──────────────────────────────────────────────────────
export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50).optional(),
  avatarUrl: z.string().url('Invalid avatar URL').optional(),
});

// ─── Learning Path Schemas ─────────────────────────────────────────────────────
export const completeLessonSchema = z.object({
  lessonId: z.string().min(1, 'Lesson ID required'),
});

// ─── Simulation Schemas ────────────────────────────────────────────────────────
export const simulationSaveStepSchema = z.object({
  step: z.number().int().min(0),
  data: z.record(z.unknown()),
});

export const simulationSubmitSchema = z.object({
  userAnswers: z.record(z.unknown()),
  timeTaken: z.number().int().min(0),
});

export const simulationNoticeSchema = z.object({
  noticeIndex: z.number().int().min(0),
  response: z.string().min(1, 'Response required'),
});

// ─── ML Schemas ────────────────────────────────────────────────────────────────
export const mlFeedbackSchema = z.object({
  recommendationType: z.string().min(1),
  itemId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

export const mlBatchPredictSchema = z.object({
  caseIds: z.array(z.string()).min(1),
});

export const mlGenerateQuizSchema = z.object({
  module: z.string().optional(),
  category: z.string().optional(),
  count: z.number().int().min(1).max(50).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  useLlm: z.boolean().optional(),
});

export const mlGenerateCaseSchema = z.object({
  baseCaseId: z.string().optional(),
  module: z.string().optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  count: z.number().int().min(1).max(10).optional(),
  useLlm: z.boolean().optional(),
});

export const mlGenerateExplanationSchema = z.object({
  attemptId: z.string().min(1),
  mistakeIndex: z.number().int().min(0).optional(),
  useLlm: z.boolean().optional(),
});

export const mlGenerateHintSchema = z.object({
  wizardStep: z.string().min(1),
  caseId: z.string().min(1),
  currentData: z.record(z.unknown()),
  useLlm: z.boolean().optional(),
});

// ─── Admin Schemas ─────────────────────────────────────────────────────────────
export const createCaseSchema = z.object({
  title: z.string().min(3, 'Title required'),
  description: z.string().min(10, 'Description required'),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  assessmentYear: z.enum(['AY_2024_25', 'AY_2025_26', 'AY_2026_27']),
  category: z.enum(['ITR', 'GST']),
  points: z.number().int().min(0).optional(),
  tags: z.array(z.string()).optional(),
});

export const updateCaseSchema = createCaseSchema.partial();

export const createArticleSchema = z.object({
  title: z.string().min(3, 'Title required'),
  slug: z.string().min(3, 'Slug required'),
  summary: z.string().min(10, 'Summary required'),
  category: z.string().min(1, 'Category required'),
  module: z.enum(['ITR', 'GST']),
  content: z.string().min(20, 'Content too short'),
  tags: z.array(z.string()).optional(),
  readTimeMin: z.number().int().min(1).optional(),
});

export const updateArticleSchema = createArticleSchema.partial();

export const updateTaxRuleSchema = z.object({
  section: z.string().optional(),
  limit: z.number().optional(),
  rate: z.number().optional(),
  description: z.string().optional(),
});

export const createHsnCodeSchema = z.object({
  code: z.string().min(1, 'HSN code required'),
  description: z.string().min(1, 'Description required'),
  rate: z.number().min(0).max(100),
  type: z.enum(['GOODS', 'SERVICES']),
});

// ─── GST Calculation Schemas ───────────────────────────────────────────────────
export const gstCalculateSchema = z.object({
  outwardSupplies: z.array(z.record(z.unknown())).optional(),
  inwardSupplies: z.array(z.record(z.unknown())).optional(),
  itcOpening: z.number().optional(),
  taxLiability: z.record(z.number()).optional(),
});
