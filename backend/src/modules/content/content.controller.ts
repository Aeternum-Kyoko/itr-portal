import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess, sendPaginated } from '../../utils/response.utils';
import { articleService, quizService } from './content.service';

export class ArticleController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, module, page = '1', limit = '12' } = req.query;
      const result = await articleService.listArticles(category as string, module as string, +page, +limit);
      sendPaginated(res, result.articles, result.total, +page, +limit);
    } catch (err) { next(err); }
  }

  async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const article = await articleService.getArticle(req.params.slug);
      sendSuccess(res, article);
    } catch (err) { next(err); }
  }

  async getCategories(_req: Request, res: Response, next: NextFunction) {
    try {
      const cats = await articleService.getCategories();
      sendSuccess(res, cats);
    } catch (err) { next(err); }
  }

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const article = await articleService.createArticle(req.body);
      sendSuccess(res, article, 'Article created', 201);
    } catch (err) { next(err); }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const article = await articleService.updateArticle(req.params.id, req.body);
      sendSuccess(res, article, 'Article updated');
    } catch (err) { next(err); }
  }

  async remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await articleService.deleteArticle(req.params.id);
      sendSuccess(res, null, 'Article deleted');
    } catch (err) { next(err); }
  }
}

export const articleController = new ArticleController();

export class QuizController {
  async getRandom(req: Request, res: Response, next: NextFunction) {
    try {
      const count = parseInt(req.query.count as string) || 10;
      const category = req.query.category as string;
      const module = req.query.module as string;
      const questions = await quizService.getRandomQuestions(count, category, module);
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
