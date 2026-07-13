import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';

/**
 * Route non trouvee.
 */
export const notFound = (req, res) =>
  sendError(res, { message: `Route introuvable : ${req.method} ${req.originalUrl}`, status: 404 });

/**
 * Gestionnaire d'erreurs centralise.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Erreur serveur';
  let errors = err.errors || null;

  // Erreurs Mongoose
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Donnees invalides';
    errors = Object.values(err.errors).map((e) => ({ champ: e.path, message: e.message }));
  }
  if (err.name === 'CastError') {
    status = 400;
    message = `Identifiant invalide : ${err.value}`;
  }
  if (err.code === 11000) {
    status = 409;
    const champ = Object.keys(err.keyValue || {})[0];
    message = `Valeur deja existante pour le champ : ${champ}`;
  }

  if (status >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${err.message}`);
    if (!env.isProd) console.error(err.stack);
  }

  return sendError(res, { message, status, errors });
};
