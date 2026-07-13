import { sendError } from '../utils/apiResponse.js';

/**
 * Middleware de validation base sur un schema Zod.
 * source : 'body' (defaut) | 'query' | 'params'
 */
export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      champ: i.path.join('.'),
      message: i.message,
    }));
    return sendError(res, { message: 'Donnees invalides', status: 400, errors });
  }
  req[source] = result.data;
  return next();
};
