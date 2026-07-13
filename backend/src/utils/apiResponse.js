/**
 * Format de reponse standardise pour toute l'API.
 * { success, message, data, meta }
 */
export const sendSuccess = (res, { data = null, message = 'OK', meta = null, status = 200 } = {}) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
};

export const sendError = (res, { message = 'Erreur', status = 400, errors = null } = {}) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
};

/**
 * Erreur applicative avec code HTTP, levee dans les services/controllers.
 */
export class AppError extends Error {
  constructor(message, status = 400, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.isOperational = true;
  }
}

/**
 * Enveloppe les controllers async pour capter les erreurs sans try/catch repetitifs.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
