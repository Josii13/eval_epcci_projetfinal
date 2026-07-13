import { Router } from 'express';
import * as ctrl from '../controllers/stats.controller.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

// ADMIN + RESPONSABLE peuvent consulter les statistiques
router.use(protect);

router.get('/dashboard', ctrl.dashboard);
router.get('/enseignants', ctrl.parEnseignant);
router.get('/enseignants/:id', ctrl.enseignant);
router.get('/classement', ctrl.classement);
router.get('/par-matiere', ctrl.parMatiere);
router.get('/par-classe', ctrl.parClasse);
router.get('/campagne/:id', ctrl.campagne);

// SIAD / Analytics
router.get('/decision', ctrl.decisionBoard);
router.get('/analytics/enseignant/:id', ctrl.enseignantAnalytics);

export default router;
