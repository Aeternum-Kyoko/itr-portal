import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { challengeSubmitSchema } from '../schemas';
import { challengeController } from './challenge.controller';

const router = Router();

router.use(authenticate);

router.get('/today', challengeController.getToday.bind(challengeController));
router.get('/history', challengeController.getHistory.bind(challengeController));
router.get('/my-history', challengeController.myHistory.bind(challengeController));
router.post('/submit', validate(challengeSubmitSchema), challengeController.submit.bind(challengeController));
router.get('/:id/leaderboard', challengeController.leaderboard.bind(challengeController));

export default router;
