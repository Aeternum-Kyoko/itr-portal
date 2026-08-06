import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { learningPathService } from './learningPath.service';

export class LearningPathController {
  async list(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const paths = await learningPathService.getAllPaths();
      sendSuccess(res, paths, 'Learning paths retrieved');
    } catch (err) { next(err); }
  }

  async detail(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const path = await learningPathService.getPathDetail(req.params.id);
      if (!path) return res.status(404).json({ success: false, message: 'Path not found' });
      sendSuccess(res, path, 'Path detail retrieved');
    } catch (err) { next(err); }
  }

  async myProgress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const progress = await learningPathService.getUserProgress(req.user!.userId);
      sendSuccess(res, progress, 'Your progress retrieved');
    } catch (err) { next(err); }
  }

  async pathProgress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await learningPathService.getPathProgress(req.user!.userId, req.params.id);
      sendSuccess(res, result, 'Path progress retrieved');
    } catch (err) { next(err); }
  }

  async completeLesson(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { lessonId } = req.body;
      const progress = await learningPathService.completeLesson(req.user!.userId, req.params.id, lessonId);
      sendSuccess(res, progress, 'Lesson completed');
    } catch (err) { next(err); }
  }

  async recommended(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await learningPathService.getRecommendedPaths(req.user!.userId);
      sendSuccess(res, result, 'Recommended paths retrieved');
    } catch (err) { next(err); }
  }
}

export const learningPathController = new LearningPathController();
