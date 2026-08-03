import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response.utils';
import { calculateTax, compareRegimes, TaxInput } from '../services/taxEngine.service';
import prisma from '../config/database';

export class TaxController {
  async calculate(req: Request, res: Response, next: NextFunction) {
    try {
      const input: TaxInput = req.body;
      const result = calculateTax(input);
      sendSuccess(res, result, 'Tax calculated');
    } catch (err) { next(err); }
  }

  async compare(req: Request, res: Response, next: NextFunction) {
    try {
      const input = req.body;
      const result = compareRegimes(input);
      sendSuccess(res, result, 'Regime comparison complete');
    } catch (err) { next(err); }
  }

  async getRules(req: Request, res: Response, next: NextFunction) {
    try {
      const { year } = req.params;
      const rules = await prisma.taxRule.findMany({
        where: { assessmentYear: year as 'AY_2024_25' | 'AY_2025_26' },
      });
      sendSuccess(res, rules);
    } catch (err) { next(err); }
  }
}

export const taxController = new TaxController();
