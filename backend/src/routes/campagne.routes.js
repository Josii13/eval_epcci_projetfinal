import { Router } from 'express';
import * as ctrl from '../controllers/campagne.controller.js';
import { protect } from '../middlewares/auth.js';
import { authorize } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { ROLES } from '../models/User.js';
import { campagneCreateSchema, campagneUpdateSchema } from '../validators/campagne.validator.js';

const router = Router();
router.use(protect);

router.get('/', ctrl.list);
router.get('/:id', ctrl.getOne);
router.post('/', authorize(ROLES.ADMIN), validate(campagneCreateSchema), ctrl.create);
router.put('/:id', authorize(ROLES.ADMIN), validate(campagneUpdateSchema), ctrl.update);
router.patch('/:id/activer', authorize(ROLES.ADMIN), ctrl.activer);
router.get('/:id/codes', authorize(ROLES.ADMIN), ctrl.getCodes);
router.patch('/:id/cloturer', authorize(ROLES.ADMIN), ctrl.cloturer);
router.delete('/:id', authorize(ROLES.ADMIN), ctrl.remove);

export default router;
