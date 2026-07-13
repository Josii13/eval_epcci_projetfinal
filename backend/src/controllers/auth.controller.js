import { User } from '../models/User.js';
import { asyncHandler, sendSuccess, AppError } from '../utils/apiResponse.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token.js';
import { logAction } from '../services/audit.service.js';

const buildTokens = (user) => {
  const payload = { sub: user._id.toString(), role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
};

/**
 * POST /auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.actif) throw new AppError('Identifiants incorrects', 401);

  const ok = await user.comparePassword(password);
  if (!ok) throw new AppError('Identifiants incorrects', 401);

  const tokens = buildTokens(user);
  await user.setRefreshToken(tokens.refreshToken);
  user.derniereConnexion = new Date();
  await user.save();

  await logAction({ user, action: 'LOGIN', entite: 'User', entiteId: user._id, ip: req.ip });

  return sendSuccess(res, {
    message: 'Connexion reussie',
    data: { user: user.toJSON(), ...tokens },
  });
});

/**
 * POST /auth/refresh
 */
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Refresh token invalide ou expire', 401);
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.actif) throw new AppError('Utilisateur introuvable', 401);

  const match = await user.compareRefreshToken(refreshToken);
  if (!match) throw new AppError('Refresh token revoque', 401);

  const tokens = buildTokens(user);
  await user.setRefreshToken(tokens.refreshToken);
  await user.save();

  return sendSuccess(res, { message: 'Token renouvele', data: tokens });
});

/**
 * POST /auth/logout
 */
export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshTokenHash');
  if (user) {
    await user.setRefreshToken(null);
    await user.save();
  }
  return sendSuccess(res, { message: 'Deconnexion reussie' });
});

/**
 * GET /auth/me
 */
export const me = asyncHandler(async (req, res) =>
  sendSuccess(res, { data: req.user.toJSON() })
);

/**
 * POST /auth/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { ancienMotDePasse, nouveauMotDePasse } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const ok = await user.comparePassword(ancienMotDePasse);
  if (!ok) throw new AppError('Ancien mot de passe incorrect', 400);

  await user.setPassword(nouveauMotDePasse);
  await user.setRefreshToken(null);
  await user.save();

  return sendSuccess(res, { message: 'Mot de passe modifie avec succes' });
});
