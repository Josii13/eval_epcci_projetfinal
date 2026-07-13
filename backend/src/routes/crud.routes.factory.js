import { Router } from 'express';
import { createCrudController } from '../controllers/crud.factory.js';
import { protect } from '../middlewares/auth.js';
import { authorize } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { ROLES } from '../models/User.js';

/**
 * Genere un routeur REST standard pour une ressource.
 * Lecture : ADMIN + RESPONSABLE. Ecriture : ADMIN uniquement.
 */
export const buildCrudRouter = (Model, { controllerOptions, createSchema, updateSchema }) => {
  const router = Router();
  const ctrl = createCrudController(Model, controllerOptions);

  router.use(protect);

  router.get('/', ctrl.list);
  router.get('/:id', ctrl.getOne);
  router.post('/', authorize(ROLES.ADMIN), validate(createSchema), ctrl.create);
  router.put('/:id', authorize(ROLES.ADMIN), validate(updateSchema), ctrl.update);
  router.delete('/:id', authorize(ROLES.ADMIN), ctrl.remove);

  return router;
};
