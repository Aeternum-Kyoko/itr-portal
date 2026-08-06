import { Router } from 'express';
import { recommendationController } from './recommendation.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { recommendationSchema } from '../schemas';

const router = Router();
router.post('/', authenticate, validate(recommendationSchema), recommendationController.generate.bind(recommendationController));

export default router;
