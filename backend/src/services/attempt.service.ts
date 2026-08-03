import prisma from '../config/database';
import { ApiError } from '../middleware/errorHandler.middleware';
import { assessAttempt, UserAnswers } from './assessmentEngine.service';
import { gamificationService } from './gamification.service';

export class AttemptService {
  async startAttempt(userId: string, caseId: string) {
    const practiceCase = await prisma.practiceCase.findUnique({ where: { id: caseId } });
    if (!practiceCase) throw new ApiError('Practice case not found', 404);

    // Check for existing in-progress attempt
    const existing = await prisma.practiceAttempt.findFirst({
      where: { userId, caseId, status: 'IN_PROGRESS' },
    });
    if (existing) return existing;

    return prisma.practiceAttempt.create({
      data: { userId, caseId, userAnswers: {} as any, status: 'IN_PROGRESS' },
    });
  }

  async saveProgress(attemptId: string, userId: string, data: Record<string, unknown>) {
    const attempt = await prisma.practiceAttempt.findFirst({
      where: { id: attemptId, userId },
    });
    if (!attempt) throw new ApiError('Attempt not found', 404);
    if (attempt.status !== 'IN_PROGRESS') throw new ApiError('Attempt already completed', 400);

    return prisma.practiceAttempt.update({
      where: { id: attemptId },
      data: { userAnswers: data as any },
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
        userAnswers: userAnswers as any,
        scoring: result.scoreBreakdown as any,
        totalScore: result.scoreBreakdown.totalScore,
        selectedRegime: userAnswers.selectedRegime,
        timeTakenSeconds: timeTaken,
        completedAt: new Date(),
      },
    });

    // Award XP and badges
    await gamificationService.awardXP(userId, result.xpEarned);
    await gamificationService.checkAndAwardBadges(userId);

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
        include: { practiceCase: { select: { title: true, difficulty: true, points: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.practiceAttempt.count({ where: { userId } }),
    ]);
    return { attempts, total };
  }
}

export const attemptService = new AttemptService();
