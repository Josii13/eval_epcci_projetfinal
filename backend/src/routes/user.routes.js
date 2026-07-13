import { Router } from 'express';
import * as ctrl from '../controllers/user.controller.js';
import { protect } from '../middlewares/auth.js';
import { authorize } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { ROLES } from '../models/User.js';
import { userCreateSchema, userUpdateSchema, resetPasswordSchema } from '../validators/user.validator.js';

const router = Router();

// Gestion des comptes : ADMIN uniquement
router.use(protect, authorize(ROLES.ADMIN));

router.get('/', ctrl.list);
router.post('/', validate(userCreateSchema), ctrl.create);
router.put('/:id', validate(userUpdateSchema), ctrl.update);
router.patch('/:id/password', validate(resetPasswordSchema), ctrl.resetPassword);
router.delete('/:id', ctrl.remove);

export default router;
