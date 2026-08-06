/**
 * Case Study Service
 * Handles CRUD for case studies, attempt tracking, and submission
 */

import { prisma } from '../../config/database';
import { logger } from '../../utils/logger.utils';
import { CASE_STUDIES, TIER_INFO, type CaseStudyData } from './caseStudyData';
import { assessCaseStudy } from './caseStudyAssessment.service';

export class CaseStudyService {
  /**
   * Seed case studies into the database if not already present
   */
  async seedCaseStudies(): Promise<void> {
    const existing = await prisma.caseStudy.count();
    if (existing > 0) return;

    logger.info('Seeding case studies into database...');
    for (const cs of CASE_STUDIES) {
      await prisma.caseStudy.create({
        data: {
          tier: cs.tier,
          title: cs.title,
          category: cs.category,
          narrative: cs.narrative,
          clientDetails: cs.clientDetails as any,
          financialData: cs.financialData as any,
          correctAnswers: cs.correctAnswers as any,
          assessmentRubric: cs.assessmentRubric as any,
          notices: (cs.notices || []) as any,
          estimatedTime: cs.estimatedTime,
          isPublished: true,
        },
      });
    }
    logger.info(`Seeded ${CASE_STUDIES.length} case studies`);
  }

  /**
   * List all case studies with user's attempt status
   */
  async listCaseStudies(userId: string) {
    const cases = await prisma.caseStudy.findMany({
      where: { isPublished: true },
      orderBy: { tier: 'asc' },
      include: {
        attempts: {
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return cases.map(c => ({
      id: c.id,
      tier: c.tier,
      title: c.title,
      category: c.category,
      estimatedTime: c.estimatedTime,
      attempt: c.attempts[0] || null,
    }));
  }

  /**
   * Get tier metadata
   */
  getTierInfo() {
    return TIER_INFO;
  }

  /**
   * Get a single case study with full details
   */
  async getCaseStudy(id: string, userId: string) {
    const cs = await prisma.caseStudy.findUnique({
      where: { id },
      include: {
        attempts: {
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!cs) return null;

    return {
      ...cs,
      correctAnswers: undefined, // Don't send correct answers to frontend
      assessmentRubric: undefined,
      currentAttempt: cs.attempts[0] || null,
    };
  }

  /**
   * Start a new attempt for a case study
   */
  async startAttempt(caseStudyId: string, userId: string) {
    // Check if there's an in-progress attempt
    const existing = await prisma.caseStudyAttempt.findFirst({
      where: { caseStudyId, userId, status: 'IN_PROGRESS' },
      orderBy: { createdAt: 'desc' },
    });

    if (existing) return existing;

    return prisma.caseStudyAttempt.create({
      data: {
        caseStudyId,
        userId,
        status: 'IN_PROGRESS',
        stepProgress: {},
        strengths: [],
        improvements: [],
      },
    });
  }

  /**
   * Save step progress (auto-save)
   */
  async saveStepProgress(attemptId: string, step: number, data: Record<string, unknown>) {
    const attempt = await prisma.caseStudyAttempt.findUnique({ where: { id: attemptId } });
    if (!attempt) throw new Error('Attempt not found');

    const progress = (attempt.stepProgress as Record<string, unknown>) || {};
    progress[`step_${step}`] = data;

    return prisma.caseStudyAttempt.update({
      where: { id: attemptId },
      data: { stepProgress: progress as any },
    });
  }

  /**
   * Submit attempt for assessment
   */
  async submitAttempt(attemptId: string, userAnswers: Record<string, unknown>, timeTaken: number) {
    const attempt = await prisma.caseStudyAttempt.findUnique({
      where: { id: attemptId },
      include: { caseStudy: true },
    });

    if (!attempt) throw new Error('Attempt not found');
    if (attempt.status === 'SUBMITTED') throw new Error('Attempt already submitted');

    // Run assessment
    const caseData = attempt.caseStudy;
    const correctAnswers = caseData.correctAnswers as any;
    const rubric = caseData.assessmentRubric as any;
    const notices = (caseData.notices as any[]) || [];

    const result = assessCaseStudy(userAnswers, correctAnswers, rubric, notices, timeTaken);

    const updated = await prisma.caseStudyAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'SUBMITTED',
        userAnswers: userAnswers as any,
        score: result.totalScore,
        rubricScores: result.rubricScores as any,
        mistakes: result.mistakes as any,
        examinerComments: result.examinerComments,
        strengths: result.strengths,
        improvements: result.improvements,
        timeTaken,
        submittedAt: new Date(),
      },
    });

    // Award XP based on score and tier
    const baseXP = 100 * caseData.tier;
    const scoreMultiplier = result.totalScore / 100;
    const awardedXP = Math.round(baseXP * scoreMultiplier);
    try {
      const { gamificationService } = await import('../gamification/gamification.service');
      const { certificateService } = await import('../gamification/certificate.service');
      await gamificationService.awardXP(attempt.userId, awardedXP);
      await certificateService.checkAndIssue(attempt.userId);
    } catch (err) {
      // Gamification not critical — don't fail submission
      console.error('Gamification integration error:', err);
    }

    return updated;
  }

  /**
   * Get attempt result with full assessment details
   */
  async getAttemptResult(attemptId: string, userId: string) {
    const attempt = await prisma.caseStudyAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { caseStudy: true },
    });

    if (!attempt) throw new Error('Attempt not found');

    return {
      attempt,
      caseStudy: {
        id: attempt.caseStudy.id,
        tier: attempt.caseStudy.tier,
        title: attempt.caseStudy.title,
        category: attempt.caseStudy.category,
        narrative: attempt.caseStudy.narrative,
        clientDetails: attempt.caseStudy.clientDetails,
        financialData: attempt.caseStudy.financialData,
        correctAnswers: attempt.caseStudy.correctAnswers,
        assessmentRubric: attempt.caseStudy.assessmentRubric,
        notices: attempt.caseStudy.notices,
      },
    };
  }

  /**
   * Respond to a notice within a case study
   */
  async respondToNotice(
    attemptId: string,
    noticeIndex: number,
    response: string,
  ): Promise<{ score: number; feedback: string }> {
    const attempt = await prisma.caseStudyAttempt.findUnique({
      where: { id: attemptId },
      include: { caseStudy: true },
    });

    if (!attempt) throw new Error('Attempt not found');

    const notices = (attempt.caseStudy.notices as any[]) || [];
    const notice = notices[noticeIndex];
    if (!notice) throw new Error('Notice not found');

    // Simple scoring: check if response mentions key elements from correct response
    const correctResp = (notice.correctResponse || '').toLowerCase();
    const userResp = response.toLowerCase();

    const keyTerms = correctResp.split(/[\s,.;]+/).filter((w: string) => w.length > 5);
    const matchedTerms = keyTerms.filter((term: string) => userResp.includes(term));
    const matchRatio = keyTerms.length > 0 ? matchedTerms.length / keyTerms.length : 0;

    const score = Math.round(matchRatio * 100);
    const feedback = score >= 70
      ? 'Excellent response. You addressed the key issues in the notice.'
      : score >= 40
      ? 'Adequate response. Some key points were addressed but important details were missed.'
      : 'Insufficient response. Review the notice carefully and address all key issues.';

    // Save the response in userAnswers
    const userAnswers = (attempt.userAnswers as Record<string, unknown>) || {};
    if (!userAnswers.noticeResponses) userAnswers.noticeResponses = [];
    (userAnswers.noticeResponses as Array<Record<string, unknown>>).push({
      noticeIndex,
      noticeType: notice.type,
      response,
      score,
      feedback,
    });

    await prisma.caseStudyAttempt.update({
      where: { id: attemptId },
      data: { userAnswers: userAnswers as any },
    });

    return { score, feedback };
  }
}

export const caseStudyService = new CaseStudyService();
