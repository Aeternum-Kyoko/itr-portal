import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { generateRecommendations } from './recommendationEngine.service';
import type { IncomeProfile } from '../../types';

export class RecommendationController {
  async generate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const profile: IncomeProfile = req.body;
      const result = generateRecommendations(profile);
      sendSuccess(res, result, 'Recommendations generated');
    } catch (err) { next(err); }
  }
}

export const recommendationController = new RecommendationController();
