import { AppError } from '../utils/apiResponse.js';

/**
 * Restreint l'acces a certains roles.
 * Usage : router.post('/', protect, authorize('ADMIN'), controller)
 */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new AppError('Non authentifie', 401));
  if (!roles.includes(req.user.role)) {
    return next(new AppError("Acces refuse : privileges insuffisants", 403));
  }
  return next();
};
