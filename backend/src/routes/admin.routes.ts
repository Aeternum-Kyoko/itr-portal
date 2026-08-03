import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { articleController } from '../controllers/article.controller';
import { practiceCaseController } from '../controllers/practiceCase.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/rbac.middleware';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/users', adminController.getUsers.bind(adminController));
router.get('/users/:id', adminController.getUserDetail.bind(adminController));
router.delete('/users/:id', adminController.deleteUser.bind(adminController));
router.get('/analytics', adminController.getAnalytics.bind(adminController));
router.get('/tax-rules', adminController.getTaxRules.bind(adminController));
router.put('/tax-rules/:id', adminController.updateTaxRule.bind(adminController));

export default router;
