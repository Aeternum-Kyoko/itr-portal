import prisma from '../../config/database';
import { logger } from '../../utils/logger.utils';

const RANK_TIERS = [
  { tier: 'BRONZE', minXp: 0, color: '#cd7f32', icon: '🥉' },
  { tier: 'SILVER', minXp: 1000, color: '#c0c0c0', icon: '🥈' },
  { tier: 'GOLD', minXp: 5000, color: '#ffd700', icon: '🥇' },
  { tier: 'PLATINUM', minXp: 15000, color: '#e5e4e2', icon: '💎' },
  { tier: 'DIAMOND', minXp: 40000, color: '#b9f2ff', icon: '💠' },
  { tier: 'MASTER', minXp: 100000, color: '#ff00ff', icon: '👑' },
];

const STREAK_MULTIPLIERS = [
  { days: 3, multiplier: 1.2 },
  { days: 7, multiplier: 1.5 },
  { days: 14, multiplier: 2.0 },
  { days: 30, multiplier: 3.0 },
];

export function getTierFromXP(xp: number) {
  let currentTier = RANK_TIERS[0];
  let nextTier = null;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) {
      currentTier = RANK_TIERS[i];
      nextTier = RANK_TIERS[i + 1] || null;
    }
  }
  const progress = nextTier
    ? Math.round(((xp - currentTier.minXp) / (nextTier.minXp - currentTier.minXp)) * 100)
    : 100;
  return { currentTier, nextTier, progress };
}

export function getStreakMultiplier(streak: number): number {
  let multiplier = 1.0;
  for (const s of STREAK_MULTIPLIERS) {
    if (streak >= s.days) multiplier = s.multiplier;
  }
  return multiplier;
}

export class GamificationService {
  async awardXP(userId: string, xp: number): Promise<void> {
    if (xp <= 0) return;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const multiplier = getStreakMultiplier(user.streak);
    const awardedXP = Math.round(xp * multiplier);
    const newXP = user.xp + awardedXP;
    const newLevel = Math.floor(newXP / 500) + 1;

    await prisma.user.update({
      where: { id: userId },
      data: { xp: newXP, level: newLevel },
    });

    // Update season rank if there's an active season
    const activeSeason = await prisma.season.findFirst({ where: { isActive: true } });
    if (activeSeason) {
      await prisma.userSeasonRank.upsert({
        where: { userId_seasonId: { userId, seasonId: activeSeason.id } },
        update: { seasonXP: { increment: awardedXP } },
        create: { userId, seasonId: activeSeason.id, seasonXP: awardedXP },
      });
    }

    if (newLevel > user.level) {
      logger.info(`User ${userId} leveled up from ${user.level} to ${newLevel} (awarded ${awardedXP} XP, ${multiplier}x multiplier)`);
    }
  }

  async updateStreak(userId: string): Promise<{ streak: number; bonusXP: number; multiplier: number }> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const now = new Date();
    const lastActive = user.lastActiveAt;
    let newStreak = user.streak;

    if (!lastActive) {
      newStreak = 1;
    } else {
      const diffMs = now.getTime() - lastActive.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 0) {
        return { streak: newStreak, bonusXP: 0, multiplier: getStreakMultiplier(newStreak) };
      } else if (diffDays === 1) {
        newStreak = user.streak + 1;
      } else {
        newStreak = 1;
      }
    }

    const bonusXP = newStreak > 1 ? 10 + (newStreak >= 7 ? 20 : 0) : 10;
    const multiplier = getStreakMultiplier(newStreak);

    await prisma.user.update({
      where: { id: userId },
      data: { streak: newStreak, lastActiveAt: now },
    });

    return { streak: newStreak, bonusXP, multiplier };
  }

  async checkAndAwardBadges(userId: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const [itrAttempts, gstAttempts, completedItr, completedGst, quizCorrect, badges] = await prisma.$transaction([
      prisma.practiceAttempt.count({ where: { userId } }),
      prisma.gstAttempt.count({ where: { userId } }),
      prisma.practiceAttempt.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.gstAttempt.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.quizAttempt.count({ where: { userId, isCorrect: true } }),
      prisma.badge.findMany(),
    ]);

    const totalCompleted = completedItr + completedGst;
    const totalAttempts = itrAttempts + gstAttempts;

    const badgeChecks: Record<string, boolean> = {
      'Tax Beginner': totalCompleted >= 1,
      'Tax Learner': user.xp >= 500,
      'Tax Analyst': user.xp >= 2000,
      'Tax Expert': user.xp >= 5000,
      'Perfect Score': await this.hasPerfectScore(userId),
      'Speed Filer': await this.hasFastCompletion(userId),
      'Quiz Master': quizCorrect >= 50,
      'Week Warrior': user.streak >= 7,
      'Case Crusher': totalCompleted >= 10,
      'Deduction Detective': await this.hasDeductionExpert(userId),
      'GST Beginner': completedGst >= 1,
      'GST Expert': completedGst >= 10,
      'Dual Filer': completedItr >= 5 && completedGst >= 5,
    };

    for (const badge of badges) {
      if (badgeChecks[badge.name] && !await this.hasBadge(userId, badge.id)) {
        await prisma.userBadge.create({
          data: { userId, badgeId: badge.id },
        }).catch(() => {});
        logger.info(`Badge "${badge.name}" awarded to user ${userId}`);
      }
    }
  }

  private async hasPerfectScore(userId: string): Promise<boolean> {
    const itr = await prisma.practiceAttempt.findFirst({ where: { userId, totalScore: 100 } });
    const gst = await prisma.gstAttempt.findFirst({ where: { userId, totalScore: 100 } });
    return !!itr || !!gst;
  }

  private async hasFastCompletion(userId: string): Promise<boolean> {
    const itr = await prisma.practiceAttempt.findFirst({ where: { userId, status: 'COMPLETED', timeTakenSeconds: { lte: 600 } } });
    const gst = await prisma.gstAttempt.findFirst({ where: { userId, status: 'COMPLETED', timeTakenSeconds: { lte: 600 } } });
    return !!itr || !!gst;
  }

  private async hasDeductionExpert(userId: string): Promise<boolean> {
    const count = await prisma.deductionEntry.count({ where: { attempt: { userId }, isCorrect: true } });
    return count >= 50;
  }

  private async hasBadge(userId: string, badgeId: string): Promise<boolean> {
    const existing = await prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId } },
    });
    return !!existing;
  }

  async getLeaderboard(limit = 20) {
    return prisma.user.findMany({
      select: { id: true, name: true, xp: true, level: true, streak: true, avatarUrl: true },
      orderBy: { xp: 'desc' },
      take: limit,
    });
  }

  async getActiveSeason() {
    return prisma.season.findFirst({ where: { isActive: true } });
  }

  async getSeasonRankings(seasonId: string, limit = 50) {
    const ranks = await prisma.userSeasonRank.findMany({
      where: { seasonId },
      include: { user: { select: { name: true, avatarUrl: true, level: true } } },
      orderBy: { seasonXP: 'desc' },
      take: limit,
    });

    return ranks.map((r, i) => ({
      rank: i + 1,
      userId: r.userId,
      name: r.user.name,
      avatarUrl: r.user.avatarUrl,
      level: r.user.level,
      seasonXP: r.seasonXP,
      tier: getTierFromXP(r.seasonXP).currentTier,
    }));
  }

  async getUserSeasonRank(userId: string, seasonId: string) {
    const rank = await prisma.userSeasonRank.findUnique({
      where: { userId_seasonId: { userId, seasonId } },
    });

    if (!rank) return null;

    const higherCount = await prisma.userSeasonRank.count({
      where: { seasonId, seasonXP: { gt: rank.seasonXP } },
    });

    return {
      ...rank,
      rank: higherCount + 1,
      tier: getTierFromXP(rank.seasonXP).currentTier,
    };
  }

  async getStreakCalendar(userId: string, days = 30) {
    const attempts = await prisma.practiceAttempt.findMany({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
      },
      select: { createdAt: true },
    });

    const quizAttempts = await prisma.quizAttempt.findMany({
      where: {
        userId,
        createdAt: { gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) },
      },
      select: { createdAt: true },
    });

    const allDates = [...attempts, ...quizAttempts].map(a => a.createdAt.toDateString());
    const uniqueDates = new Set(allDates);

    const calendar = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      calendar.push({
        date: date.toISOString().split('T')[0],
        active: uniqueDates.has(date.toDateString()),
      });
    }

    return calendar;
  }
}

export const gamificationService = new GamificationService();
