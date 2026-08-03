import { Router } from 'express';
import { taxController } from '../controllers/tax.controller';
const router = Router();
router.post('/calculate', taxController.calculate.bind(taxController));
router.post('/compare', taxController.compare.bind(taxController));
router.get('/rules/:year', taxController.getRules.bind(taxController));
export default router;
