import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/response.utils';
import prisma from '../../config/database';

export class AdminController {
  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '20', search } = req.query;
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
      const where = search ? {
        OR: [
          { name: { contains: search as string, mode: 'insensitive' as const } },
          { email: { contains: search as string, mode: 'insensitive' as const } },
        ],
      } : {};
      const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
          where,
          select: { id: true, email: true, name: true, role: true, xp: true, level: true, streak: true, createdAt: true, _count: { select: { attempts: true, gstAttempts: true } } },
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit as string),
        }),
        prisma.user.count({ where }),
      ]);
      sendSuccess(res, users, 'Users retrieved', 200, { total, page: +page, limit: +limit, pages: Math.ceil(total / +limit) });
    } catch (err) { next(err); }
  }

  async getAnalytics(_req: Request, res: Response, next: NextFunction) {
    try {
      const [totalUsers, totalItrAttempts, completedItr, totalGstAttempts, completedGst, totalArticles, totalQuestions, totalGstCases, totalItrCases] = await prisma.$transaction([
        prisma.user.count({ where: { role: 'STUDENT' } }),
        prisma.practiceAttempt.count(),
        prisma.practiceAttempt.count({ where: { status: 'COMPLETED' } }),
        prisma.gstAttempt.count(),
        prisma.gstAttempt.count({ where: { status: 'COMPLETED' } }),
        prisma.article.count({ where: { isPublished: true } }),
        prisma.quizQuestion.count({ where: { isActive: true } }),
        prisma.gstPracticeCase.count({ where: { isPublished: true } }),
        prisma.practiceCase.count({ where: { isPublished: true } }),
      ]);

      const avgItrScore = await prisma.practiceAttempt.aggregate({
        where: { status: 'COMPLETED', totalScore: { not: null } },
        _avg: { totalScore: true },
      });

      const avgGstScore = await prisma.gstAttempt.aggregate({
        where: { status: 'COMPLETED', totalScore: { not: null } },
        _avg: { totalScore: true },
      });

      const recentItrAttempts = await prisma.practiceAttempt.findMany({
        where: { status: 'COMPLETED' },
        include: { user: { select: { name: true } }, practiceCase: { select: { title: true } } },
        orderBy: { completedAt: 'desc' },
        take: 5,
      });

      const recentGstAttempts = await prisma.gstAttempt.findMany({
        where: { status: 'COMPLETED' },
        include: { user: { select: { name: true } }, gstPracticeCase: { select: { title: true } } },
        orderBy: { completedAt: 'desc' },
        take: 5,
      });

      sendSuccess(res, {
        totalUsers,
        totalItrAttempts,
        completedItr,
        totalGstAttempts,
        completedGst,
        completionRate: (totalItrAttempts + totalGstAttempts) > 0
          ? Math.round(((completedItr + completedGst) / (totalItrAttempts + totalGstAttempts)) * 100)
          : 0,
        avgItrScore: Math.round(avgItrScore._avg.totalScore ?? 0),
        avgGstScore: Math.round(avgGstScore._avg.totalScore ?? 0),
        totalArticles,
        totalQuestions,
        totalGstCases,
        totalItrCases,
        recentItrAttempts,
        recentGstAttempts,
      });
    } catch (err) { next(err); }
  }

  async updateTaxRule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const rule = await prisma.taxRule.update({ where: { id }, data: req.body });
      sendSuccess(res, rule, 'Tax rule updated');
    } catch (err) { next(err); }
  }

  async getTaxRules(_req: Request, res: Response, next: NextFunction) {
    try {
      const rules = await prisma.taxRule.findMany({ orderBy: [{ assessmentYear: 'desc' }, { regime: 'asc' }] });
      sendSuccess(res, rules);
    } catch (err) { next(err); }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.user.delete({ where: { id: req.params.id } });
      sendSuccess(res, null, 'User deleted');
    } catch (err) { next(err); }
  }

  async getUserDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
        include: {
          attempts: { include: { practiceCase: { select: { title: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
          gstAttempts: { include: { gstPracticeCase: { select: { title: true } } }, orderBy: { createdAt: 'desc' }, take: 10 },
          userBadges: { include: { badge: true } },
          learningProgress: true,
          _count: { select: { attempts: true, gstAttempts: true, quizAttempts: true } },
        },
      });
      sendSuccess(res, user);
    } catch (err) { next(err); }
  }

  // ─── GST Tax Rules ───────────────────────────────────────────────────────

  async getGstTaxRules(_req: Request, res: Response, next: NextFunction) {
    try {
      const rules = await prisma.gstTaxRule.findMany({ where: { isActive: true }, orderBy: { financialYear: 'desc' } });
      sendSuccess(res, rules);
    } catch (err) { next(err); }
  }

  async updateGstTaxRule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const rule = await prisma.gstTaxRule.update({ where: { id }, data: req.body });
      sendSuccess(res, rule, 'GST tax rule updated');
    } catch (err) { next(err); }
  }

  async getHsnCodes(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = '1', limit = '20', search } = req.query;
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
      const where = search ? { code: { contains: search as string, mode: 'insensitive' as const } } : {};
      const [codes, total] = await prisma.$transaction([
        prisma.hsnCode.findMany({ where, orderBy: { code: 'asc' }, skip, take: parseInt(limit as string) }),
        prisma.hsnCode.count({ where }),
      ]);
      sendSuccess(res, codes, 'HSN codes retrieved', 200, { total, page: +page, limit: +limit, pages: Math.ceil(total / +limit) });
    } catch (err) { next(err); }
  }

  async createHsnCode(req: Request, res: Response, next: NextFunction) {
    try {
      const code = await prisma.hsnCode.create({ data: req.body });
      sendSuccess(res, code, 'HSN code created', 201);
    } catch (err) { next(err); }
  }
}

export const adminController = new AdminController();
