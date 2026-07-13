import rateLimit from 'express-rate-limit';

/**
 * Limite generale de l'API.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requetes, reessayez plus tard.' },
});

/**
 * Limite stricte sur le login (anti brute-force).
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de tentatives de connexion, reessayez dans 15 minutes.' },
});

/**
 * Limite sur la soumission publique d'evaluations.
 */
export const submitLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de soumissions, patientez un instant.' },
});
