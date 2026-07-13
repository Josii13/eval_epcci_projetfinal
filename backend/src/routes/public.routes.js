import { Router } from 'express';
import * as ctrl from '../controllers/public.controller.js';
import { submitLimiter } from '../middlewares/rateLimit.js';

const router = Router();

// Aucune authentification : acces par token unique
router.get('/evaluation/:token', ctrl.getFormulaire);
router.post('/evaluation/:token', submitLimiter, ctrl.soumettre);

export default router;
