import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import prisma from '../../config/database';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { Response, NextFunction } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { updateProfileSchema } from '../schemas';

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

router.put('/profile', validate(updateProfileSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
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
    const [itrAttempts, completedItr, gstAttempts, completedGst, badges, quizStats, caseStudyAttempts, completedCaseStudies] = await prisma.$transaction([
      prisma.practiceAttempt.count({ where: { userId } }),
      prisma.practiceAttempt.findMany({ where: { userId, status: 'COMPLETED' }, select: { totalScore: true, createdAt: true } }),
      prisma.gstAttempt.count({ where: { userId } }),
      prisma.gstAttempt.findMany({ where: { userId, status: 'COMPLETED' }, select: { totalScore: true, createdAt: true } }),
      prisma.userBadge.findMany({ where: { userId }, include: { badge: true } }),
      prisma.quizAttempt.aggregate({ where: { userId }, _count: { id: true } }),
      prisma.caseStudyAttempt.count({ where: { userId } }),
      prisma.caseStudyAttempt.findMany({ where: { userId, status: 'SUBMITTED' }, select: { score: true, createdAt: true } }),
    ]);

    const allCompleted = [...completedItr, ...completedGst];
    const avgScore = allCompleted.length > 0
      ? Math.round(allCompleted.reduce((sum, a) => sum + (a.totalScore || 0), 0) / allCompleted.length)
      : 0;

    const scoreHistory = allCompleted
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(-15)
      .map(a => ({ score: a.totalScore, date: a.createdAt }));

    const caseStudyAvgScore = completedCaseStudies.length > 0
      ? Math.round(completedCaseStudies.reduce((sum, a) => sum + (a.score || 0), 0) / completedCaseStudies.length)
      : 0;

    sendSuccess(res, {
      totalItrAttempts: itrAttempts,
      completedItrAttempts: completedItr.length,
      totalGstAttempts: gstAttempts,
      completedGstAttempts: completedGst.length,
      totalAttempts: itrAttempts + gstAttempts,
      avgScore,
      badges,
      quizTotal: quizStats._count.id,
      scoreHistory,
      totalCaseStudyAttempts: caseStudyAttempts,
      completedCaseStudies: completedCaseStudies.length,
      caseStudyAvgScore,
    });
  } catch (err) { next(err); }
});

router.get('/learning-progress', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const progress = await prisma.userLearningProgress.findMany({
      where: { userId: req.user!.userId },
    });
    sendSuccess(res, progress);
  } catch (err) { next(err); }
});

export default router;
