import { Router } from 'express';
import { attemptController } from './attempt.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { startAttemptSchema, saveAttemptSchema, submitAttemptSchema, startGstAttemptSchema, submitGstAttemptSchema } from '../schemas';

const router = Router();
router.use(authenticate);

// ─── ITR Attempts ──────────────────────────────────────────────────────────
router.post('/', validate(startAttemptSchema), attemptController.start.bind(attemptController));
router.put('/:id', validate(saveAttemptSchema), attemptController.save.bind(attemptController));
router.post('/:id/submit', validate(submitAttemptSchema), attemptController.submit.bind(attemptController));
router.get('/:id/result', attemptController.getResult.bind(attemptController));
router.get('/my/all', attemptController.myAttempts.bind(attemptController));

// ─── GST Attempts ──────────────────────────────────────────────────────────
router.post('/gst/start', validate(startGstAttemptSchema), attemptController.startGst.bind(attemptController));
router.put('/gst/:id', validate(saveAttemptSchema), attemptController.saveGst.bind(attemptController));
router.post('/gst/:id/submit', validate(submitGstAttemptSchema), attemptController.submitGst.bind(attemptController));
router.get('/gst/:id/result', attemptController.getGstResult.bind(attemptController));
router.get('/my/gst/all', attemptController.myGstAttempts.bind(attemptController));

export default router;
