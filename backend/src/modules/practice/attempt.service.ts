import prisma from '../../config/database';
import { ApiError } from '../../middleware/errorHandler.middleware';
import { assessAttempt } from '../assessment/assessmentEngine.service';
import { gamificationService } from '../gamification/gamification.service';
import type { UserAnswers } from '../../types';

export class AttemptService {
  async startAttempt(userId: string, caseId: string) {
    const practiceCase = await prisma.practiceCase.findUnique({ where: { id: caseId } });
    if (!practiceCase) throw new ApiError('Practice case not found', 404);

    const existing = await prisma.practiceAttempt.findFirst({
      where: { userId, caseId, status: 'IN_PROGRESS' },
    });
    if (existing) return existing;

    return prisma.practiceAttempt.create({
      data: { userId, caseId, userAnswers: {}, status: 'IN_PROGRESS' },
    });
  }

  async saveProgress(attemptId: string, userId: string, data: Record<string, unknown>) {
    const attempt = await prisma.practiceAttempt.findFirst({ where: { id: attemptId, userId } });
    if (!attempt) throw new ApiError('Attempt not found', 404);
    if (attempt.status !== 'IN_PROGRESS') throw new ApiError('Attempt already completed', 400);

    return prisma.practiceAttempt.update({
      where: { id: attemptId },
      data: { userAnswers: data as never },
    });
  }

  async submitAttempt(attemptId: string, userId: string, userAnswers: UserAnswers, timeTaken?: number) {
    const attempt = await prisma.practiceAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { practiceCase: true },
    });
    if (!attempt) throw new ApiError('Attempt not found', 404);
    if (attempt.status !== 'IN_PROGRESS') throw new ApiError('Attempt already submitted', 400);

    const correctAnswers = attempt.practiceCase.correctAnswers as Record<string, unknown>;
    const incomeData = attempt.practiceCase.incomeData as Record<string, unknown>;

    const result = assessAttempt(
      userAnswers,
      correctAnswers as unknown as Parameters<typeof assessAttempt>[1],
      incomeData,
    );

    const updated = await prisma.practiceAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'COMPLETED',
        userAnswers: userAnswers as never,
        scoring: result.scoreBreakdown as never,
        totalScore: result.scoreBreakdown.totalScore,
        selectedRegime: userAnswers.selectedRegime,
        timeTakenSeconds: timeTaken,
        completedAt: new Date(),
      },
    });

    await gamificationService.awardXP(userId, result.xpEarned);
    await gamificationService.checkAndAwardBadges(userId);
    await this.updateLearningProgress(userId, 'ITR', result.scoreBreakdown.totalScore);

    return { attempt: updated, assessment: result };
  }

  async getAttemptResult(attemptId: string, userId: string) {
    const attempt = await prisma.practiceAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { practiceCase: true },
    });
    if (!attempt) throw new ApiError('Attempt not found', 404);
    if (attempt.status !== 'COMPLETED') throw new ApiError('Attempt not yet submitted', 400);
    return attempt;
  }

  async getUserAttempts(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [attempts, total] = await prisma.$transaction([
      prisma.practiceAttempt.findMany({
        where: { userId },
        include: { practiceCase: { select: { title: true, difficulty: true, points: true, category: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.practiceAttempt.count({ where: { userId } }),
    ]);
    return { attempts, total };
  }

  // ─── GST Attempts ────────────────────────────────────────────────────────

  async startGstAttempt(userId: string, caseId: string) {
    const gstCase = await prisma.gstPracticeCase.findUnique({ where: { id: caseId } });
    if (!gstCase) throw new ApiError('GST practice case not found', 404);

    const existing = await prisma.gstAttempt.findFirst({
      where: { userId, caseId, status: 'IN_PROGRESS' },
    });
    if (existing) return existing;

    return prisma.gstAttempt.create({
      data: { userId, caseId, userAnswers: {}, status: 'IN_PROGRESS', returnType: gstCase.returnType },
    });
  }

  async saveGstProgress(attemptId: string, userId: string, data: Record<string, unknown>) {
    const attempt = await prisma.gstAttempt.findFirst({ where: { id: attemptId, userId } });
    if (!attempt) throw new ApiError('GST attempt not found', 404);
    if (attempt.status !== 'IN_PROGRESS') throw new ApiError('Attempt already completed', 400);

    return prisma.gstAttempt.update({
      where: { id: attemptId },
      data: { userAnswers: data as never },
    });
  }

  async submitGstAttempt(attemptId: string, userId: string, userAnswers: Record<string, unknown>, timeTaken?: number) {
    const attempt = await prisma.gstAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { gstPracticeCase: true },
    });
    if (!attempt) throw new ApiError('GST attempt not found', 404);
    if (attempt.status !== 'IN_PROGRESS') throw new ApiError('Attempt already submitted', 400);

    const correctAnswers = attempt.gstPracticeCase.correctAnswers as Record<string, unknown>;
    const { assessGstAttempt } = await import('../gst/gstAssessment.service');
    const result = assessGstAttempt(userAnswers as never, correctAnswers as never);

    const updated = await prisma.gstAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'COMPLETED',
        userAnswers: userAnswers as never,
        scoring: result.scoreBreakdown as never,
        totalScore: result.scoreBreakdown.totalScore,
        timeTakenSeconds: timeTaken,
        completedAt: new Date(),
      },
    });

    await gamificationService.awardXP(userId, result.xpEarned);
    await gamificationService.checkAndAwardBadges(userId);
    await this.updateLearningProgress(userId, 'GST', result.scoreBreakdown.totalScore);

    return { attempt: updated, assessment: result };
  }

  async getGstAttemptResult(attemptId: string, userId: string) {
    const attempt = await prisma.gstAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { gstPracticeCase: true },
    });
    if (!attempt) throw new ApiError('GST attempt not found', 404);
    if (attempt.status !== 'COMPLETED') throw new ApiError('Attempt not yet submitted', 400);
    return attempt;
  }

  async getUserGstAttempts(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [attempts, total] = await prisma.$transaction([
      prisma.gstAttempt.findMany({
        where: { userId },
        include: { gstPracticeCase: { select: { title: true, difficulty: true, points: true, returnType: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.gstAttempt.count({ where: { userId } }),
    ]);
    return { attempts, total };
  }

  // ─── Learning Progress ───────────────────────────────────────────────────

  private async updateLearningProgress(userId: string, module: 'ITR' | 'GST', score: number) {
    const existing = await prisma.userLearningProgress.findUnique({
      where: { userId_module: { userId, module } },
    });

    if (existing) {
      const newCompleted = existing.completedCount + 1;
      const newAvg = ((existing.avgScore * existing.completedCount) + score) / newCompleted;
      await prisma.userLearningProgress.update({
        where: { id: existing.id },
        data: {
          totalAttempts: existing.totalAttempts + 1,
          completedCount: newCompleted,
          avgScore: Math.round(newAvg * 100) / 100,
          lastAttemptAt: new Date(),
        },
      });
    } else {
      await prisma.userLearningProgress.create({
        data: {
          userId,
          module,
          totalAttempts: 1,
          completedCount: 1,
          avgScore: score,
          lastAttemptAt: new Date(),
        },
      });
    }
  }
}

export const attemptService = new AttemptService();
