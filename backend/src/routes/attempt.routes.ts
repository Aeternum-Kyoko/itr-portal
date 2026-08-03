import { Router } from 'express';
import { attemptController } from '../controllers/attempt.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);
router.post('/', attemptController.start.bind(attemptController));
router.put('/:id', attemptController.save.bind(attemptController));
router.post('/:id/submit', attemptController.submit.bind(attemptController));
router.get('/:id/result', attemptController.getResult.bind(attemptController));
router.get('/my/all', attemptController.myAttempts.bind(attemptController));
export default router;
