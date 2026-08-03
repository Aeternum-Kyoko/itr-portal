import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { attemptService } from '../services/attempt.service';
import { sendSuccess } from '../utils/response.utils';

export class AttemptController {
  async start(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { caseId } = req.body;
      const attempt = await attemptService.startAttempt(req.user!.userId, caseId);
      sendSuccess(res, attempt, 'Attempt started', 201);
    } catch (err) { next(err); }
  }

  async save(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attempt = await attemptService.saveProgress(id, req.user!.userId, req.body);
      sendSuccess(res, attempt, 'Progress saved');
    } catch (err) { next(err); }
  }

  async submit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { userAnswers, timeTaken } = req.body;
      const result = await attemptService.submitAttempt(id, req.user!.userId, userAnswers, timeTaken);
      sendSuccess(res, result, 'Attempt submitted successfully');
    } catch (err) { next(err); }
  }

  async getResult(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attempt = await attemptService.getAttemptResult(id, req.user!.userId);
      sendSuccess(res, attempt);
    } catch (err) { next(err); }
  }

  async myAttempts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const { attempts, total } = await attemptService.getUserAttempts(req.user!.userId, page, limit);
      sendSuccess(res, attempts, 'Attempts retrieved', 200, { total, page, limit, pages: Math.ceil(total / limit) });
    } catch (err) { next(err); }
  }
}

export const attemptController = new AttemptController();
