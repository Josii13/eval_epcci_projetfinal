import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import enseignantRoutes from './enseignant.routes.js';
import matiereRoutes from './matiere.routes.js';
import classeRoutes from './classe.routes.js';
import critereRoutes from './critere.routes.js';
import anneeRoutes from './annee.routes.js';
import campagneRoutes from './campagne.routes.js';
import publicRoutes from './public.routes.js';
import statsRoutes from './stats.routes.js';

const router = Router();

router.get('/', (_req, res) =>
  res.json({
    success: true,
    message: 'API EPCCI - Evaluation des enseignants',
    version: '1.0.0',
    endpoints: [
      '/api/v1/auth',
      '/api/v1/users',
      '/api/v1/enseignants',
      '/api/v1/matieres',
      '/api/v1/classes',
      '/api/v1/criteres',
      '/api/v1/annees',
      '/api/v1/campagnes',
      '/api/v1/public/evaluation/:token',
      '/api/v1/stats',
    ],
  })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/enseignants', enseignantRoutes);
router.use('/matieres', matiereRoutes);
router.use('/classes', classeRoutes);
router.use('/criteres', critereRoutes);
router.use('/annees', anneeRoutes);
router.use('/campagnes', campagneRoutes);
router.use('/public', publicRoutes);
router.use('/stats', statsRoutes);

export default router;
