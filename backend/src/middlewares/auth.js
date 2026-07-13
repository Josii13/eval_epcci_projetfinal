import { verifyAccessToken } from '../utils/token.js';
import { AppError } from '../utils/apiResponse.js';
import { User } from '../models/User.js';

/**
 * Verifie le token JWT (header Authorization: Bearer <token>)
 * et attache l'utilisateur a req.user.
 */
export const protect = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      throw new AppError('Non authentifie : token manquant', 401);
    }
    const token = header.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.sub);
    if (!user || !user.actif) {
      throw new AppError('Non authentifie : compte introuvable ou desactive', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    return next(new AppError('Token invalide ou expire', 401));
  }
};
