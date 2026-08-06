import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { updateTaxRuleSchema, createHsnCodeSchema } from '../schemas';

const router = Router();
router.use(authenticate, requireAdmin);

// User management
router.get('/users', adminController.getUsers.bind(adminController));
router.get('/users/:id', adminController.getUserDetail.bind(adminController));
router.delete('/users/:id', adminController.deleteUser.bind(adminController));

// Analytics
router.get('/analytics', adminController.getAnalytics.bind(adminController));

// ITR Tax rules
router.get('/tax-rules', adminController.getTaxRules.bind(adminController));
router.put('/tax-rules/:id', validate(updateTaxRuleSchema), adminController.updateTaxRule.bind(adminController));

// GST Tax rules
router.get('/gst-tax-rules', adminController.getGstTaxRules.bind(adminController));
router.put('/gst-tax-rules/:id', validate(updateTaxRuleSchema), adminController.updateGstTaxRule.bind(adminController));

// HSN Codes
router.get('/hsn-codes', adminController.getHsnCodes.bind(adminController));
router.post('/hsn-codes', validate(createHsnCodeSchema), adminController.createHsnCode.bind(adminController));

export default router;
