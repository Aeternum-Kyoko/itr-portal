import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { mlService } from './ml.service';

export class MLController {
  // ─── Adaptive Learning ───────────────────────────────────────────────────

  async getDifficulty(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = await mlService.getDifficulty(userId);
      sendSuccess(res, data, 'Recommended difficulty retrieved');
    } catch (err) { next(err); }
  }

  async getNextCases(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 5;
      const data = await mlService.getNextCases(userId, limit);
      sendSuccess(res, data, 'Recommended cases retrieved');
    } catch (err) { next(err); }
  }

  async getSimulationCases(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const limit = parseInt(req.query.limit as string) || 5;
      const data = await mlService.getSimulationCases(userId, limit);
      sendSuccess(res, data, 'Simulation case recommendations retrieved');
    } catch (err) { next(err); }
  }

  async getLearningPath(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const steps = parseInt(req.query.steps as string) || 10;
      const data = await mlService.getLearningPath(userId, steps);
      sendSuccess(res, data, 'Personalized learning path retrieved');
    } catch (err) { next(err); }
  }

  async submitFeedback(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.submitFeedback({
        userId: req.user!.userId,
        recommendationType: req.body.recommendationType,
        itemId: req.body.itemId,
        rating: req.body.rating,
        comment: req.body.comment,
      });
      sendSuccess(res, data, 'Feedback recorded');
    } catch (err) { next(err); }
  }

  // ─── Performance Prediction ─────────────────────────────────────────────

  async getScorePrediction(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const caseId = req.params.caseId;
      const data = await mlService.getScorePrediction(userId, caseId);
      sendSuccess(res, data, 'Score prediction retrieved');
    } catch (err) { next(err); }
  }

  async getExamReadiness(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = await mlService.getExamReadiness(userId);
      sendSuccess(res, data, 'Exam readiness retrieved');
    } catch (err) { next(err); }
  }

  async getWeakAreas(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = await mlService.getWeakAreas(userId);
      sendSuccess(res, data, 'Weak areas retrieved');
    } catch (err) { next(err); }
  }

  async getForecast(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const days = parseInt(req.query.days as string) || 30;
      const data = await mlService.getForecast(userId, days);
      sendSuccess(res, data, 'Performance forecast retrieved');
    } catch (err) { next(err); }
  }

  async batchPredict(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const caseIds: string[] = req.body.caseIds;
      const data = await mlService.batchPredict(userId, caseIds);
      sendSuccess(res, data, 'Batch predictions retrieved');
    } catch (err) { next(err); }
  }

  // ─── Content Generation ─────────────────────────────────────────────────

  async generateQuiz(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.generateQuiz({
        module: req.body.module,
        category: req.body.category,
        count: req.body.count,
        difficulty: req.body.difficulty,
        useLlm: req.body.useLlm,
      });
      sendSuccess(res, data, 'Quiz questions generated');
    } catch (err) { next(err); }
  }

  async generateCase(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.generateCase({
        baseCaseId: req.body.baseCaseId,
        module: req.body.module,
        difficulty: req.body.difficulty,
        count: req.body.count,
        useLlm: req.body.useLlm,
      });
      sendSuccess(res, data, 'Practice case generated');
    } catch (err) { next(err); }
  }

  async generateExplanation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.generateExplanation({
        userId: req.user!.userId,
        attemptId: req.body.attemptId,
        mistakeIndex: req.body.mistakeIndex,
        useLlm: req.body.useLlm,
      });
      sendSuccess(res, data, 'Explanation generated');
    } catch (err) { next(err); }
  }

  async generateHint(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.generateHint({
        wizardStep: req.body.wizardStep,
        caseId: req.body.caseId,
        userId: req.user!.userId,
        currentData: req.body.currentData,
        useLlm: req.body.useLlm,
      });
      sendSuccess(res, data, 'Hint generated');
    } catch (err) { next(err); }
  }

  async getAIContent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const status = (req.query.status as string) || 'PENDING';
      const limit = parseInt(req.query.limit as string) || 50;
      const data = await mlService.getAIContent(status, limit);
      sendSuccess(res, data, 'AI content retrieved');
    } catch (err) { next(err); }
  }

  async approveContent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.approveContent(req.params.id, req.user!.userId);
      sendSuccess(res, data, 'Content approved');
    } catch (err) { next(err); }
  }

  async rejectContent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.rejectContent(req.params.id, req.user!.userId);
      sendSuccess(res, data, 'Content rejected');
    } catch (err) { next(err); }
  }

  // ─── Analytics ──────────────────────────────────────────────────────────

  async getClusters(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.getClusters();
      sendSuccess(res, data, 'Cluster distribution retrieved');
    } catch (err) { next(err); }
  }

  async getAtRisk(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.getAtRisk();
      sendSuccess(res, data, 'At-risk students retrieved');
    } catch (err) { next(err); }
  }

  async getUserCluster(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = await mlService.getUserCluster(userId);
      sendSuccess(res, data, 'User cluster info retrieved');
    } catch (err) { next(err); }
  }

  async getInsights(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = await mlService.getInsights(userId);
      sendSuccess(res, data, 'Personal insights retrieved');
    } catch (err) { next(err); }
  }

  async getContentEffectiveness(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.getContentEffectiveness();
      sendSuccess(res, data, 'Content effectiveness retrieved');
    } catch (err) { next(err); }
  }

  async getPlatformTrends(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.getPlatformTrends();
      sendSuccess(res, data, 'Platform trends retrieved');
    } catch (err) { next(err); }
  }

  async retrainClusters(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await mlService.retrainClusters();
      sendSuccess(res, data, 'Clustering model retrained');
    } catch (err) { next(err); }
  }

  // ─── Health ─────────────────────────────────────────────────────────────

  async checkHealth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const healthy = await mlService.checkHealth();
      sendSuccess(res, { healthy, service: 'ml' }, 'ML health check completed');
    } catch (err) { next(err); }
  }
}

export const mlController = new MLController();
