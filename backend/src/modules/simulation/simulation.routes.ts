import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { simulationSaveStepSchema, simulationSubmitSchema, simulationNoticeSchema } from '../schemas';
import { simulationController } from './simulation.controller';

const router = Router();

router.use(authenticate);

// Case Study endpoints
router.get('/cases', simulationController.listCases.bind(simulationController));
router.get('/cases/tiers', simulationController.getTiers.bind(simulationController));
router.get('/cases/:id', simulationController.getCase.bind(simulationController));
router.post('/cases/:id/start', simulationController.startAttempt.bind(simulationController));
router.put('/attempts/:id/step', validate(simulationSaveStepSchema), simulationController.saveStep.bind(simulationController));
router.post('/attempts/:id/submit', validate(simulationSubmitSchema), simulationController.submitAttempt.bind(simulationController));
router.get('/attempts/:id/result', simulationController.getResult.bind(simulationController));
router.post('/attempts/:id/notices', validate(simulationNoticeSchema), simulationController.respondToNotice.bind(simulationController));

// AI User Profile
router.get('/ai-profile', simulationController.getAIProfile.bind(simulationController));

// Legacy compatibility
router.get('/', simulationController.list.bind(simulationController));
router.get('/:id', simulationController.detail.bind(simulationController));

export default router;
