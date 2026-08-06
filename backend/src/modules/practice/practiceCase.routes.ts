import { Router } from 'express';
import { practiceCaseController } from './practiceCase.controller';
import { attemptController } from './attempt.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCaseSchema, updateCaseSchema } from '../schemas';

const router = Router();

// ─── ITR Practice Cases ────────────────────────────────────────────────────
router.get('/', practiceCaseController.list.bind(practiceCaseController));
router.get('/:id', practiceCaseController.getById.bind(practiceCaseController));
router.post('/', authenticate, requireAdmin, validate(createCaseSchema), practiceCaseController.create.bind(practiceCaseController));
router.put('/:id', authenticate, requireAdmin, validate(updateCaseSchema), practiceCaseController.update.bind(practiceCaseController));
router.delete('/:id', authenticate, requireAdmin, practiceCaseController.remove.bind(practiceCaseController));

// ─── GST Practice Cases ────────────────────────────────────────────────────
router.get('/gst/list', practiceCaseController.listGst.bind(practiceCaseController));
router.get('/gst/:id', practiceCaseController.getGstById.bind(practiceCaseController));
router.post('/gst', authenticate, requireAdmin, validate(createCaseSchema), practiceCaseController.createGst.bind(practiceCaseController));
router.put('/gst/:id', authenticate, requireAdmin, validate(updateCaseSchema), practiceCaseController.updateGst.bind(practiceCaseController));
router.delete('/gst/:id', authenticate, requireAdmin, practiceCaseController.removeGst.bind(practiceCaseController));

export default router;
