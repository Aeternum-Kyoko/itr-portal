import { Router } from 'express';
import { quizController } from '../controllers/quiz.controller';
import { authenticate } from '../middleware/auth.middleware';
const router = Router();
router.get('/random', quizController.getRandom.bind(quizController));
router.post('/submit', authenticate, quizController.submit.bind(quizController));
router.get('/history', authenticate, quizController.history.bind(quizController));
router.get('/stats', authenticate, quizController.stats.bind(quizController));
export default router;
