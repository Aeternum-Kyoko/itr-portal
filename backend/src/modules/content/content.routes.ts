import { Router } from 'express';
import { articleController, quizController } from './content.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createArticleSchema, updateArticleSchema, quizSubmitSchema } from '../schemas';

const router = Router();

// Articles
router.get('/articles', articleController.list.bind(articleController));
router.get('/articles/categories', articleController.getCategories.bind(articleController));
router.get('/articles/:slug', articleController.getBySlug.bind(articleController));
router.post('/articles', authenticate, requireAdmin, validate(createArticleSchema), articleController.create.bind(articleController));
router.put('/articles/:id', authenticate, requireAdmin, validate(updateArticleSchema), articleController.update.bind(articleController));
router.delete('/articles/:id', authenticate, requireAdmin, articleController.remove.bind(articleController));

// Quiz
router.get('/quizzes/random', quizController.getRandom.bind(quizController));
router.post('/quizzes/submit', authenticate, validate(quizSubmitSchema), quizController.submit.bind(quizController));
router.get('/quizzes/history', authenticate, quizController.history.bind(quizController));
router.get('/quizzes/stats', authenticate, quizController.stats.bind(quizController));

export default router;
