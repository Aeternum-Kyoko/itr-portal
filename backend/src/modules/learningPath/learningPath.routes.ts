import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { completeLessonSchema } from '../schemas';
import { learningPathController } from './learningPath.controller';

const router = Router();

router.get('/', authenticate, learningPathController.list.bind(learningPathController));
router.get('/recommended', authenticate, learningPathController.recommended.bind(learningPathController));
router.get('/progress', authenticate, learningPathController.myProgress.bind(learningPathController));
router.get('/:id', authenticate, learningPathController.detail.bind(learningPathController));
router.get('/:id/progress', authenticate, learningPathController.pathProgress.bind(learningPathController));
router.post('/:id/complete-lesson', authenticate, validate(completeLessonSchema), learningPathController.completeLesson.bind(learningPathController));

export default router;
