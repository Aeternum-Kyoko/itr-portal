import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { caseStudyService } from './caseStudy.service';
import { aiUserProfileService } from './aiUserProfile.service';

export class SimulationController {
  // ─── Case Study Endpoints ───

  async listCases(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await caseStudyService.seedCaseStudies();
      const cases = await caseStudyService.listCaseStudies(req.user!.userId);
      sendSuccess(res, cases, 'Case studies retrieved');
    } catch (err) { next(err); }
  }

  async getTiers(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const tiers = caseStudyService.getTierInfo();
      sendSuccess(res, tiers, 'Tier metadata retrieved');
    } catch (err) { next(err); }
  }

  async getCase(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const cs = await caseStudyService.getCaseStudy(req.params.id, req.user!.userId);
      if (!cs) return res.status(404).json({ success: false, message: 'Case study not found' });
      sendSuccess(res, cs, 'Case study retrieved');
    } catch (err) { next(err); }
  }

  async startAttempt(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const attempt = await caseStudyService.startAttempt(req.params.id, req.user!.userId);
      sendSuccess(res, attempt, 'Attempt started');
    } catch (err) { next(err); }
  }

  async saveStep(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { step, data } = req.body;
      const attempt = await caseStudyService.saveStepProgress(req.params.id, step, data);
      sendSuccess(res, attempt, 'Step progress saved');
    } catch (err) { next(err); }
  }

  async submitAttempt(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { userAnswers, timeTaken } = req.body;
      const attempt = await caseStudyService.submitAttempt(req.params.id, userAnswers, timeTaken);
      sendSuccess(res, attempt, 'Attempt submitted for assessment');
    } catch (err) {
      if (err instanceof Error && err.message === 'Attempt already submitted') {
        return res.status(409).json({ success: false, message: 'Attempt already submitted' });
      }
      next(err);
    }
  }

  async getResult(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await caseStudyService.getAttemptResult(req.params.id, req.user!.userId);
      sendSuccess(res, result, 'Assessment result retrieved');
    } catch (err) { next(err); }
  }

  async respondToNotice(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { noticeIndex, response } = req.body;
      const result = await caseStudyService.respondToNotice(req.params.id, noticeIndex, response);
      sendSuccess(res, result, 'Notice response submitted');
    } catch (err) { next(err); }
  }

  // ─── AI User Profile ───

  async getAIProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const profile = await aiUserProfileService.buildProfile(req.user!.userId);
      sendSuccess(res, profile, 'AI user profile generated');
    } catch (err) { next(err); }
  }

  // Legacy compatibility
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await caseStudyService.seedCaseStudies();
      const cases = await caseStudyService.listCaseStudies(req.user!.userId);
      sendSuccess(res, cases, 'Case studies retrieved');
    } catch (err) { next(err); }
  }

  async detail(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const cs = await caseStudyService.getCaseStudy(req.params.id, req.user!.userId);
      if (!cs) return res.status(404).json({ success: false, message: 'Case study not found' });
      sendSuccess(res, cs, 'Case study retrieved');
    } catch (err) { next(err); }
  }
}

export const simulationController = new SimulationController();
