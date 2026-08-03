import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response.utils';
import prisma from '../config/database';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Response, NextFunction } from 'express';

const router = Router();
router.use(authenticate);

router.get('/profile', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, name: true, role: true, xp: true, level: true, streak: true, avatarUrl: true, createdAt: true },
    });
    sendSuccess(res, user);
  } catch (err) { next(err); }
});

router.put('/profile', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, avatarUrl } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { name, avatarUrl },
      select: { id: true, email: true, name: true, role: true, xp: true, level: true, streak: true, avatarUrl: true },
    });
    sendSuccess(res, user, 'Profile updated');
  } catch (err) { next(err); }
});

router.get('/stats', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const [attempts, completedAttempts, badges, quizStats] = await prisma.$transaction([
      prisma.practiceAttempt.count({ where: { userId } }),
      prisma.practiceAttempt.findMany({ where: { userId, status: 'COMPLETED' }, select: { totalScore: true, createdAt: true } }),
      prisma.userBadge.findMany({ where: { userId }, include: { badge: true } }),
      prisma.quizAttempt.aggregate({ where: { userId }, _count: { id: true } }),
    ]);

    const avgScore = completedAttempts.length > 0
      ? Math.round(completedAttempts.reduce((sum, a) => sum + (a.totalScore || 0), 0) / completedAttempts.length)
      : 0;

    const scoreHistory = completedAttempts.slice(-10).map(a => ({
      score: a.totalScore,
      date: a.createdAt,
    }));

    sendSuccess(res, { totalAttempts: attempts, completedAttempts: completedAttempts.length, avgScore, badges, quizTotal: quizStats._count.id, scoreHistory });
  } catch (err) { next(err); }
});

export default router;
