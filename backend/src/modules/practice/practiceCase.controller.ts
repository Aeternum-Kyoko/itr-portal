import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/response.utils';
import prisma from '../../config/database';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class PracticeCaseController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { difficulty, year, category, page = '1', limit = '12' } = req.query;
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
      const where = {
        isPublished: true,
        ...(difficulty && { difficulty: difficulty as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }),
        ...(year && { assessmentYear: year as 'AY_2024_25' | 'AY_2025_26' | 'AY_2026_27' }),
        ...(category && { category: category as 'ITR' | 'GST' }),
      };
      const [cases, total] = await prisma.$transaction([
        prisma.practiceCase.findMany({
          where,
          select: { id: true, title: true, description: true, difficulty: true, assessmentYear: true, category: true, points: true, tags: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit as string),
        }),
        prisma.practiceCase.count({ where }),
      ]);
      sendSuccess(res, cases, 'Cases retrieved', 200, { total, page: +page, limit: +limit, pages: Math.ceil(total / +limit) });
    } catch (err) { next(err); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const practiceCase = await prisma.practiceCase.findUnique({
        where: { id: req.params.id },
        select: { id: true, title: true, description: true, difficulty: true, assessmentYear: true, category: true, incomeData: true, points: true, tags: true, itrFormId: true },
      });
      if (!practiceCase) return sendSuccess(res, null, 'Not found');
      sendSuccess(res, practiceCase);
    } catch (err) { next(err); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const c = await prisma.practiceCase.create({ data: req.body });
      sendSuccess(res, c, 'Case created', 201);
    } catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const c = await prisma.practiceCase.update({ where: { id: req.params.id }, data: req.body });
      sendSuccess(res, c, 'Case updated');
    } catch (err) { next(err); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.practiceCase.delete({ where: { id: req.params.id } });
      sendSuccess(res, null, 'Case deleted');
    } catch (err) { next(err); }
  }

  // ─── GST Practice Cases ──────────────────────────────────────────────────

  async listGst(req: Request, res: Response, next: NextFunction) {
    try {
      const { difficulty, returnType, page = '1', limit = '12' } = req.query;
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
      const where = {
        isPublished: true,
        ...(difficulty && { difficulty: difficulty as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' }),
        ...(returnType && { returnType: returnType as 'GSTR_1' | 'GSTR_3B' | 'GSTR_4' | 'GSTR_9' | 'GSTR_9C' }),
      };
      const [cases, total] = await prisma.$transaction([
        prisma.gstPracticeCase.findMany({
          where,
          select: { id: true, title: true, description: true, difficulty: true, returnType: true, financialYear: true, businessName: true, businessType: true, points: true, tags: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          skip,
          take: parseInt(limit as string),
        }),
        prisma.gstPracticeCase.count({ where }),
      ]);
      sendSuccess(res, cases, 'GST cases retrieved', 200, { total, page: +page, limit: +limit, pages: Math.ceil(total / +limit) });
    } catch (err) { next(err); }
  }

  async getGstById(req: Request, res: Response, next: NextFunction) {
    try {
      const gstCase = await prisma.gstPracticeCase.findUnique({
        where: { id: req.params.id },
        select: { id: true, title: true, description: true, difficulty: true, returnType: true, financialYear: true, gstin: true, businessName: true, businessType: true, isInterState: true, caseData: true, points: true, tags: true },
      });
      if (!gstCase) return sendSuccess(res, null, 'Not found');
      sendSuccess(res, gstCase);
    } catch (err) { next(err); }
  }

  async createGst(req: Request, res: Response, next: NextFunction) {
    try {
      const c = await prisma.gstPracticeCase.create({ data: req.body });
      sendSuccess(res, c, 'GST case created', 201);
    } catch (err) { next(err); }
  }

  async updateGst(req: Request, res: Response, next: NextFunction) {
    try {
      const c = await prisma.gstPracticeCase.update({ where: { id: req.params.id }, data: req.body });
      sendSuccess(res, c, 'GST case updated');
    } catch (err) { next(err); }
  }

  async removeGst(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.gstPracticeCase.delete({ where: { id: req.params.id } });
      sendSuccess(res, null, 'GST case deleted');
    } catch (err) { next(err); }
  }
}

export const practiceCaseController = new PracticeCaseController();
