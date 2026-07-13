import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import * as stats from '../services/stats.service.js';
import * as analytics from '../services/analytics.service.js';

// Recupere l'annee academique depuis la query (?annee=<id>), sinon undefined (= toutes)
const annee = (req) => req.query.annee || undefined;

export const dashboard = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getDashboardStats(annee(req)) })
);

export const parEnseignant = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getStatsParEnseignant(annee(req)) })
);

export const classement = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit || '5', 10), 20);
  return sendSuccess(res, { data: await stats.getClassement(limit, annee(req)) });
});

export const parMatiere = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getStatsParMatiere(annee(req)) })
);

export const parClasse = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getStatsParClasse(annee(req)) })
);

export const enseignant = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getStatsEnseignant(req.params.id, annee(req)) })
);

export const campagne = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await stats.getResultatsCampagne(req.params.id) })
);

/* ---- SIAD / Analytics ---- */

export const decisionBoard = asyncHandler(async (_req, res) =>
  sendSuccess(res, { data: await analytics.getDecisionBoard() })
);

export const enseignantAnalytics = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: await analytics.getEnseignantAnalytics(req.params.id) })
);
