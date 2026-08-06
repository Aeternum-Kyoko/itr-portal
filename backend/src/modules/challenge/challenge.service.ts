import { prisma } from '../../config/database';
import { logger } from '../../utils/logger.utils';

const CHALLENGE_TEMPLATES = [
  {
    type: 'ITR_SPEED',
    title: 'ITR Speed Round',
    description: 'File 3 simple ITR-1 cases in under 15 minutes. Test your speed and accuracy!',
    xpReward: 150,
    difficulty: 'BEGINNER',
  },
  {
    type: 'GST_MARATHON',
    title: 'GST Marathon',
    description: 'File GSTR-1 and GSTR-3B for a business. Complete the full GST return cycle.',
    xpReward: 200,
    difficulty: 'INTERMEDIATE',
  },
  {
    type: 'DEDUCTION_DETECTIVE',
    title: 'Deduction Detective',
    description: 'Classify 20 deductions correctly. Every mistake costs you points!',
    xpReward: 100,
    difficulty: 'INTERMEDIATE',
  },
  {
    type: 'QUIZ_SPRINT',
    title: 'Quiz Sprint',
    description: 'Answer 20 tax questions in 5 minutes. How fast can you think?',
    xpReward: 120,
    difficulty: 'BEGINNER',
  },
  {
    type: 'NOTICE_NINJA',
    title: 'Notice Ninja',
    description: 'Handle 3 tax notices correctly. Identify discrepancies and draft responses.',
    xpReward: 180,
    difficulty: 'ADVANCED',
  },
  {
    type: 'CASE_STUDY_MASTER',
    title: 'Case Study Master',
    description: 'Complete a Tier 3+ case study with 80%+ score. Test your real-world CA skills!',
    xpReward: 250,
    difficulty: 'ADVANCED',
  },
];

export class ChallengeService {
  async getTodayChallenge() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let challenge = await prisma.dailyChallenge.findFirst({
      where: { date: { gte: today, lt: tomorrow } },
      include: { attempts: { select: { userId: true, score: true } } },
    });

    if (!challenge) {
      // Auto-generate today's challenge
      const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
      const template = CHALLENGE_TEMPLATES[dayOfYear % CHALLENGE_TEMPLATES.length];
      challenge = await prisma.dailyChallenge.create({
        data: {
          date: today,
          type: template.type as any,
          title: template.title,
          description: template.description,
          xpReward: template.xpReward,
          difficulty: template.difficulty as any,
          caseIds: [],
          questionIds: [],
        },
        include: { attempts: true },
      });
      logger.info(`Auto-generated daily challenge: ${template.title}`);
    }

    return challenge;
  }

  async getChallengeHistory(limit = 10) {
    return prisma.dailyChallenge.findMany({
      where: { date: { lt: new Date() } },
      orderBy: { date: 'desc' },
      take: limit,
      include: { attempts: { select: { userId: true, score: true } } },
    });
  }

  async submitChallengeAttempt(userId: string, challengeId: string, score: number, timeTakenSec?: number) {
    const existing = await prisma.challengeAttempt.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });

    if (existing) {
      // Update if better score
      if (score > existing.score) {
        return prisma.challengeAttempt.update({
          where: { id: existing.id },
          data: { score, timeTakenSec, completedAt: new Date() },
        });
      }
      return existing;
    }

    const attempt = await prisma.challengeAttempt.create({
      data: { userId, challengeId, score, timeTakenSec },
    });

    // Update participant count
    await prisma.dailyChallenge.update({
      where: { id: challengeId },
      data: { participants: { increment: 1 } },
    });

    return attempt;
  }

  async getUserChallengeHistory(userId: string) {
    return prisma.challengeAttempt.findMany({
      where: { userId },
      include: { challenge: true },
      orderBy: { completedAt: 'desc' },
    });
  }

  async getChallengeLeaderboard(challengeId: string) {
    const attempts = await prisma.challengeAttempt.findMany({
      where: { challengeId },
      include: { user: { select: { name: true, avatarUrl: true, level: true } } },
      orderBy: { score: 'desc' },
      take: 20,
    });

    return attempts.map((a, i) => ({
      rank: i + 1,
      userId: a.userId,
      name: a.user.name,
      avatarUrl: a.user.avatarUrl,
      level: a.user.level,
      score: a.score,
      timeTakenSec: a.timeTakenSec,
    }));
  }
}

export const challengeService = new ChallengeService();
