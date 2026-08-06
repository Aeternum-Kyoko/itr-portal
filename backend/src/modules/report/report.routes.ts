import { Router } from 'express';
import { reportController } from './report.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { reportGenerateSchema } from '../schemas';

const router = Router();
router.use(authenticate);
router.post('/generate', validate(reportGenerateSchema), reportController.generate.bind(reportController));
router.get('/my', reportController.myReports.bind(reportController));

export default router;
