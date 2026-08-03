import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';
const router = Router();
router.use(authenticate);
router.post('/generate', reportController.generate.bind(reportController));
router.get('/my', reportController.myReports.bind(reportController));
export default router;
