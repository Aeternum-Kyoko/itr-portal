import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { gstCalculateSchema } from '../schemas';
import { gstController } from './gst.controller';

const router = Router();

router.use(authenticate);

router.post('/calculate/gstr-1', validate(gstCalculateSchema), gstController.calculateGstr1.bind(gstController));
router.post('/calculate/gstr-3b', validate(gstCalculateSchema), gstController.calculateGstr3B.bind(gstController));
router.post('/calculate/gstr-4', validate(gstCalculateSchema), gstController.calculateGstr4.bind(gstController));
router.post('/calculate/gstr-9', validate(gstCalculateSchema), gstController.calculateGstr9.bind(gstController));
router.post('/calculate/gstr-9c', validate(gstCalculateSchema), gstController.calculateGstr9C.bind(gstController));
router.get('/return-types', gstController.getReturnTypes.bind(gstController));
router.get('/registration-types', gstController.getRegistrationTypes.bind(gstController));
router.get('/rates', gstController.getGstRates.bind(gstController));
router.get('/cases', gstController.listPracticeCases.bind(gstController));
router.get('/cases/:id', gstController.getPracticeCaseById.bind(gstController));

export default router;
