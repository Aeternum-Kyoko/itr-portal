import { Response, NextFunction } from 'express';
import { Request } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response.utils';
import { quizService } from '../services/quiz.service';

export class QuizController {
  async getRandom(req: Request, res: Response, next: NextFunction) {
    try {
      const count = parseInt(req.query.count as string) || 10;
      const category = req.query.category as string;
      const questions = await quizService.getRandomQuestions(count, category);
      sendSuccess(res, questions);
    } catch (err) { next(err); }
  }

  async submit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { answers } = req.body;
      const result = await quizService.submitAnswers(req.user!.userId, answers);
      sendSuccess(res, result, 'Quiz submitted');
    } catch (err) { next(err); }
  }

  async history(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await quizService.getUserQuizHistory(req.user!.userId, page, limit);
      sendSuccess(res, result);
    } catch (err) { next(err); }
  }

  async stats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const stats = await quizService.getUserStats(req.user!.userId);
      sendSuccess(res, stats);
    } catch (err) { next(err); }
  }
}

export const quizController = new QuizController();
