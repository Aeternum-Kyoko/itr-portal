import prisma from '../config/database';

export class GamificationService {
  async awardXP(userId: string, xp: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;

    const newXP = user.xp + xp;
    const newLevel = this.calculateLevel(newXP);

    await prisma.user.update({
      where: { id: userId },
      data: { xp: newXP, level: newLevel },
    });

    return { newXP, newLevel, xpGained: xp, leveledUp: newLevel > user.level };
  }

  calculateLevel(xp: number): number {
    if (xp < 100) return 1;
    if (xp < 300) return 2;
    if (xp < 600) return 3;
    if (xp < 1000) return 4;
    if (xp < 1500) return 5;
    if (xp < 2500) return 6;
    if (xp < 4000) return 7;
    if (xp < 6000) return 8;
    if (xp < 9000) return 9;
    return 10;
  }

  async checkAndAwardBadges(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userBadges: { include: { badge: true } }, attempts: true, quizAttempts: true },
    });
    if (!user) return;

    const earnedBadgeNames = user.userBadges.map(ub => ub.badge.name);
    const allBadges = await prisma.badge.findMany();
    const newBadges = [];

    for (const badge of allBadges) {
      if (earnedBadgeNames.includes(badge.name)) continue;

      let shouldAward = false;

      if (badge.xpRequired > 0 && user.xp >= badge.xpRequired) {
        shouldAward = true;
      } else if (badge.name === 'Tax Beginner' && user.attempts.length >= 1) {
        shouldAward = true;
      } else if (badge.name === 'Case Crusher' && user.attempts.filter(a => a.status === 'COMPLETED').length >= 10) {
        shouldAward = true;
      } else if (badge.name === 'Quiz Master') {
        const correctQuiz = user.quizAttempts.filter(q => q.isCorrect).length;
        if (correctQuiz >= 50) shouldAward = true;
      } else if (badge.name === 'Week Warrior' && user.streak >= 7) {
        shouldAward = true;
      } else if (badge.name === 'Perfect Score') {
        const perfect = user.attempts.some(a => a.status === 'COMPLETED' && (a.totalScore ?? 0) >= 100);
        if (perfect) shouldAward = true;
      } else if (badge.name === 'Speed Filer') {
        const fast = user.attempts.some(a => a.status === 'COMPLETED' && a.timeTakenSeconds !== null && (a.timeTakenSeconds ?? Infinity) <= 600);
        if (fast) shouldAward = true;
      }

      if (shouldAward) {
        await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
        newBadges.push(badge);
      }
    }

    return newBadges;
  }

  async getLeaderboard(limit = 20) {
    return prisma.user.findMany({
      select: { id: true, name: true, xp: true, level: true, streak: true, avatarUrl: true },
      orderBy: { xp: 'desc' },
      take: limit,
    });
  }
}

export const gamificationService = new GamificationService();
