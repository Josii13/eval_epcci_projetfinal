import { User, ROLES } from '../models/User.js';
import { asyncHandler, sendSuccess, AppError } from '../utils/apiResponse.js';
import { logAction } from '../services/audit.service.js';

/** Empeche de se retrouver sans aucun administrateur actif. */
const assertPasLeDernierAdmin = async (userId) => {
  const cible = await User.findById(userId);
  if (!cible || cible.role !== ROLES.ADMIN) return;
  const autresAdmins = await User.countDocuments({
    _id: { $ne: userId }, role: ROLES.ADMIN, actif: true,
  });
  if (autresAdmins === 0) {
    throw new AppError('Impossible : ce compte est le dernier administrateur actif', 400);
  }
};

export const list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 100);
  const filter = {};
  if (req.query.search) {
    const rgx = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ nom: rgx }, { prenoms: rgx }, { email: rgx }];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  return sendSuccess(res, { data: items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const create = asyncHandler(async (req, res) => {
  const { nom, prenoms, email, role, password, actif = true } = req.body;
  const existe = await User.findOne({ email: email.toLowerCase() });
  if (existe) throw new AppError('Un compte existe déjà avec cet email', 409);

  const user = new User({ nom, prenoms, email, role, actif });
  await user.setPassword(password);
  await user.save();

  await logAction({ user: req.user, action: 'CREATE', entite: 'User', entiteId: user._id, ip: req.ip });
  return sendSuccess(res, { message: 'Utilisateur créé', data: user.toJSON(), status: 201 });
});

export const update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  // Désactivation / changement de rôle : ne pas retirer le dernier admin
  if (req.body.actif === false || (req.body.role && req.body.role !== ROLES.ADMIN)) {
    await assertPasLeDernierAdmin(id);
  }
  const user = await User.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!user) throw new AppError('Utilisateur introuvable', 404);

  await logAction({ user: req.user, action: 'UPDATE', entite: 'User', entiteId: id, ip: req.ip });
  return sendSuccess(res, { message: 'Utilisateur mis à jour', data: user.toJSON() });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+passwordHash');
  if (!user) throw new AppError('Utilisateur introuvable', 404);
  await user.setPassword(req.body.nouveauMotDePasse);
  await user.setRefreshToken(null); // invalide les sessions existantes
  await user.save();

  await logAction({ user: req.user, action: 'RESET_PASSWORD', entite: 'User', entiteId: user._id, ip: req.ip });
  return sendSuccess(res, { message: 'Mot de passe réinitialisé' });
});

export const remove = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (String(id) === String(req.user._id)) {
    throw new AppError('Vous ne pouvez pas supprimer votre propre compte', 400);
  }
  await assertPasLeDernierAdmin(id);
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('Utilisateur introuvable', 404);

  await logAction({ user: req.user, action: 'DELETE', entite: 'User', entiteId: id, ip: req.ip });
  return sendSuccess(res, { message: 'Utilisateur supprimé' });
});
