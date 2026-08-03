import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sendSuccess, sendPaginated } from '../utils/response.utils';
import { articleService } from '../services/article.service';

export class ArticleController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, page = '1', limit = '12' } = req.query;
      const result = await articleService.listArticles(category as string, +page, +limit);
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
