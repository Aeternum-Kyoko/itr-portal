import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { attemptService } from './attempt.service';
import { sendSuccess } from '../../utils/response.utils';

export class AttemptController {
  // ─── ITR Attempts ────────────────────────────────────────────────────────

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

  // ─── GST Attempts ────────────────────────────────────────────────────────

  async startGst(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { caseId } = req.body;
      const attempt = await attemptService.startGstAttempt(req.user!.userId, caseId);
      sendSuccess(res, attempt, 'GST attempt started', 201);
    } catch (err) { next(err); }
  }

  async saveGst(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attempt = await attemptService.saveGstProgress(id, req.user!.userId, req.body);
      sendSuccess(res, attempt, 'GST progress saved');
    } catch (err) { next(err); }
  }

  async submitGst(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { userAnswers, timeTaken } = req.body;
      const result = await attemptService.submitGstAttempt(id, req.user!.userId, userAnswers, timeTaken);
      sendSuccess(res, result, 'GST attempt submitted successfully');
    } catch (err) { next(err); }
  }

  async getGstResult(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const attempt = await attemptService.getGstAttemptResult(id, req.user!.userId);
      sendSuccess(res, attempt);
    } catch (err) { next(err); }
  }

  async myGstAttempts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const { attempts, total } = await attemptService.getUserGstAttempts(req.user!.userId, page, limit);
      sendSuccess(res, attempts, 'GST attempts retrieved', 200, { total, page, limit, pages: Math.ceil(total / limit) });
    } catch (err) { next(err); }
  }
}

export const attemptController = new AttemptController();
