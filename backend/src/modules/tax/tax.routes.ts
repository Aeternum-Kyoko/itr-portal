import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { taxCalculateSchema, taxCompareSchema } from '../schemas';
import { taxController } from './tax.controller';

const router = Router();

router.use(authenticate);

// Tax calculation
router.post('/calculate', validate(taxCalculateSchema), taxController.calculate.bind(taxController));
router.post('/compare', validate(taxCompareSchema), taxController.compare.bind(taxController));
router.get('/rules/:year', taxController.getRules.bind(taxController));
router.get('/itr-forms', taxController.getItrForms.bind(taxController));
router.get('/itr-forms/:formType', taxController.getItrForm.bind(taxController));
router.post('/itr-forms/recommend', taxController.recommendForm.bind(taxController));
router.post('/presumptive', taxController.calculatePresumptive.bind(taxController));

// Official Rules Guide
router.get('/guide/rules', taxController.getAllRules.bind(taxController));
router.get('/guide/rules/categories', taxController.getRuleCategories.bind(taxController));
router.get('/guide/rules/category/:category', taxController.getRulesByCategory.bind(taxController));
router.get('/guide/rules/act/:act', taxController.getRulesByAct.bind(taxController));
router.get('/guide/rules/search', taxController.searchRules.bind(taxController));
router.get('/guide/rules/:id', taxController.getRuleById.bind(taxController));

// Compliance Engine (§234A/B/C, §234F, Advance Tax)
router.post('/compliance/calculate', taxController.calculateCompliance.bind(taxController));
router.post('/compliance/advance-tax', taxController.getAdvanceTaxSchedule.bind(taxController));

// Loss Setoff Engine
router.post('/loss-setoff/calculate', taxController.calculateLossSetoff.bind(taxController));
router.get('/loss-setoff/carry-forward-periods', taxController.getCarryForwardPeriods.bind(taxController));

// Presumptive Taxation Engine
router.post('/presumptive/calculate', taxController.calculatePresumptiveTax.bind(taxController));
router.post('/presumptive/check-44ad', taxController.check44AD.bind(taxController));

export default router;
