import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/response.utils';
import {
  calculateGstr1, calculateGstr3B, calculateGstr4,
  calculateGstr9, calculateGstr9C,
  GST_RETURN_TYPES, getGstRegistrationTypes, GST_RATES,
} from './gstEngine.service';
import type { GstSupply, GstPurchase, GstInputTaxCredit } from '../../types';
import { prisma } from '../../config/database';

export class GstController {
  async calculateGstr1(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplies } = req.body;
      const result = calculateGstr1(supplies as GstSupply[]);
      sendSuccess(res, result, 'GSTR-1 calculated');
    } catch (err) { next(err); }
  }

  async calculateGstr3B(req: Request, res: Response, next: NextFunction) {
    try {
      const { outwardSupplies, inwardSupplies, itcOpening, tdsDeducted } = req.body;
      const result = calculateGstr3B(
        outwardSupplies as GstSupply[],
        inwardSupplies as GstPurchase[],
        itcOpening as GstInputTaxCredit,
        tdsDeducted || 0,
      );
      sendSuccess(res, result, 'GSTR-3B calculated');
    } catch (err) { next(err); }
  }

  async calculateGstr4(req: Request, res: Response, next: NextFunction) {
    try {
      const { supplies, compositionType, totalTurnover } = req.body;
      const result = calculateGstr4(supplies as GstSupply[], compositionType, totalTurnover);
      sendSuccess(res, result, 'GSTR-4 calculated');
    } catch (err) { next(err); }
  }

  async calculateGstr9(req: Request, res: Response, next: NextFunction) {
    try {
      const { monthlyReturns } = req.body;
      const result = calculateGstr9(monthlyReturns);
      sendSuccess(res, result, 'GSTR-9 calculated');
    } catch (err) { next(err); }
  }

  async calculateGstr9C(req: Request, res: Response, next: NextFunction) {
    try {
      const { gstr9Data, auditedTurnover, auditedTaxLiability, auditedItc } = req.body;
      const result = calculateGstr9C(gstr9Data, auditedTurnover, auditedTaxLiability, auditedItc);
      sendSuccess(res, result, 'GSTR-9C reconciliation complete');
    } catch (err) { next(err); }
  }

  async getReturnTypes(_req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, GST_RETURN_TYPES);
    } catch (err) { next(err); }
  }

  async getRegistrationTypes(_req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, getGstRegistrationTypes());
    } catch (err) { next(err); }
  }

  async getGstRates(_req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, GST_RATES);
    } catch (err) { next(err); }
  }

  async listPracticeCases(req: Request, res: Response, next: NextFunction) {
    try {
      const { difficulty, returnType, page = 1, limit = 50 } = req.query;
      const where: Record<string, unknown> = {};
      if (difficulty) where.difficulty = difficulty;
      if (returnType) where.returnType = returnType;
      const cases = await prisma.gstPracticeCase.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      });
      sendSuccess(res, cases, 'GST practice cases retrieved');
    } catch (err) { next(err); }
  }

  async getPracticeCaseById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const gstCase = await prisma.gstPracticeCase.findUnique({ where: { id } });
      if (!gstCase) {
        return res.status(404).json({ success: false, message: 'GST practice case not found' });
      }
      sendSuccess(res, gstCase, 'GST practice case retrieved');
    } catch (err) { next(err); }
  }
}

export const gstController = new GstController();
