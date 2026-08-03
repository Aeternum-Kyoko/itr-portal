import { Router } from 'express';
import { practiceCaseController } from '../controllers/practiceCase.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/rbac.middleware';

const router = Router();

router.get('/', practiceCaseController.list.bind(practiceCaseController));
router.get('/:id', practiceCaseController.getById.bind(practiceCaseController));
router.post('/', authenticate, requireAdmin, practiceCaseController.create.bind(practiceCaseController));
router.put('/:id', authenticate, requireAdmin, practiceCaseController.update.bind(practiceCaseController));
router.delete('/:id', authenticate, requireAdmin, practiceCaseController.remove.bind(practiceCaseController));

export default router;
