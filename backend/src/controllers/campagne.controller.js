import crypto from 'crypto';
import { Campagne } from '../models/Campagne.js';
import { Classe } from '../models/Classe.js';
import { AnneeAcademique } from '../models/AnneeAcademique.js';
import { asyncHandler, sendSuccess, AppError } from '../utils/apiResponse.js';
import { logAction } from '../services/audit.service.js';
import { env } from '../config/env.js';
import { sendMail, buildLienEvaluationEmail } from '../utils/mailer.js';

// Alphabet sans caracteres ambigus (pas de 0/O/1/I/L)
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genererCode = (long = 6) => {
  let c = '';
  const bytes = crypto.randomBytes(long);
  for (let i = 0; i < long; i += 1) c += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return c;
};
const genererCodesUniques = (n) => {
  const set = new Set();
  while (set.size < n) set.add(genererCode());
  return Array.from(set).map((code) => ({ code, used: false }));
};

const POPULATE = [
  { path: 'enseignant', select: 'nom prenoms specialite' },
  { path: 'matiere', select: 'code libelle' },
  { path: 'classe', select: 'filiere niveau effectif' },
  { path: 'criteres', select: 'libelle categorie poids' },
  { path: 'anneeAcademique', select: 'libelle' },
];

/**
 * GET /campagnes  (liste paginee + filtres statut/enseignant/annee)
 */
export const list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 100);
  const filter = {};
  ['statut', 'enseignant', 'classe', 'matiere', 'anneeAcademique'].forEach((f) => {
    if (req.query[f]) filter[f] = req.query[f];
  });

  const [items, total] = await Promise.all([
    Campagne.find(filter).populate(POPULATE).sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit),
    Campagne.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await Campagne.findById(req.params.id).populate(POPULATE);
  if (!item) throw new AppError('Campagne introuvable', 404);
  return sendSuccess(res, { data: item });
});

/**
 * POST /campagnes  (creation en BROUILLON)
 */
export const create = asyncHandler(async (req, res) => {
  const classe = await Classe.findById(req.body.classe);
  if (!classe) throw new AppError('Classe introuvable', 404);

  // Rattache a l'annee active par defaut si aucune n'est precisee
  let anneeAcademique = req.body.anneeAcademique;
  if (!anneeAcademique) {
    const active = await AnneeAcademique.findOne({ active: true }).select('_id');
    anneeAcademique = active?._id;
  }

  const campagne = await Campagne.create({
    ...req.body,
    anneeAcademique,
    nombreReponsesAttendues: classe.effectif,
    createdBy: req.user._id,
    statut: 'BROUILLON',
  });

  await logAction({ user: req.user, action: 'CREATE', entite: 'Campagne', entiteId: campagne._id, ip: req.ip });
  const populated = await campagne.populate(POPULATE);
  return sendSuccess(res, { message: 'Campagne creee', data: populated, status: 201 });
});

/**
 * PUT /campagnes/:id  (modifiable uniquement en BROUILLON)
 */
export const update = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findById(req.params.id);
  if (!campagne) throw new AppError('Campagne introuvable', 404);
  if (campagne.statut !== 'BROUILLON') {
    throw new AppError('Seule une campagne en brouillon peut etre modifiee', 400);
  }
  if (req.body.classe) {
    const classe = await Classe.findById(req.body.classe);
    if (classe) campagne.nombreReponsesAttendues = classe.effectif;
  }
  Object.assign(campagne, req.body);
  await campagne.save();

  await logAction({ user: req.user, action: 'UPDATE', entite: 'Campagne', entiteId: campagne._id, ip: req.ip });
  return sendSuccess(res, { message: 'Campagne mise a jour', data: await campagne.populate(POPULATE) });
});

/**
 * PATCH /campagnes/:id/activer  (genere le token + passe ACTIVE + email)
 */
export const activer = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findById(req.params.id).populate(POPULATE);
  if (!campagne) throw new AppError('Campagne introuvable', 404);
  if (campagne.statut === 'ACTIVE') throw new AppError('Campagne deja active', 400);
  if (campagne.statut === 'ARCHIVEE') throw new AppError('Campagne archivee', 400);

  campagne.genererToken();
  campagne.statut = 'ACTIVE';
  campagne.dateOuverture = campagne.dateOuverture || new Date();

  // Genere les codes individuels si l'acces par code est active
  if (campagne.accesParCode) {
    const nb = Math.max(campagne.nombreReponsesAttendues || 0, 1);
    campagne.codes = genererCodesUniques(nb);
  }
  await campagne.save();

  const lien = `${env.clientUrl}/evaluation/${campagne.token}`;

  // Envoi email non bloquant
  if (req.body?.emailDestinataire) {
    sendMail({
      to: req.body.emailDestinataire,
      subject: `Evaluation - ${campagne.enseignant?.nom} (${campagne.matiere?.libelle})`,
      html: buildLienEvaluationEmail({
        enseignant: `${campagne.enseignant?.nom} ${campagne.enseignant?.prenoms}`,
        matiere: campagne.matiere?.libelle,
        classe: `${campagne.classe?.filiere} ${campagne.classe?.niveau}`,
        lien,
      }),
    }).catch(() => {});
  }

  await logAction({ user: req.user, action: 'ACTIVATE', entite: 'Campagne', entiteId: campagne._id, ip: req.ip });
  return sendSuccess(res, { message: 'Campagne activee', data: { campagne, lien } });
});

/**
 * PATCH /campagnes/:id/cloturer
 */
export const cloturer = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findById(req.params.id);
  if (!campagne) throw new AppError('Campagne introuvable', 404);
  if (campagne.statut !== 'ACTIVE') throw new AppError('Seule une campagne active peut etre cloturee', 400);

  campagne.statut = 'CLOTUREE';
  campagne.dateCloture = new Date();
  await campagne.save();

  await logAction({ user: req.user, action: 'CLOSE', entite: 'Campagne', entiteId: campagne._id, ip: req.ip });
  return sendSuccess(res, { message: 'Campagne cloturee', data: campagne });
});

/**
 * DELETE /campagnes/:id  (uniquement BROUILLON)
 */
export const remove = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findById(req.params.id);
  if (!campagne) throw new AppError('Campagne introuvable', 404);
  if (campagne.statut !== 'BROUILLON') {
    throw new AppError('Seule une campagne en brouillon peut etre supprimee', 400);
  }
  await campagne.deleteOne();
  await logAction({ user: req.user, action: 'DELETE', entite: 'Campagne', entiteId: req.params.id, ip: req.ip });
  return sendSuccess(res, { message: 'Campagne supprimee' });
});

/**
 * GET /campagnes/:id/codes  (liste des codes individuels a distribuer)
 */
export const getCodes = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findById(req.params.id)
    .select('+codes titre accesParCode')
    .populate('matiere', 'code libelle')
    .populate('classe', 'filiere niveau');
  if (!campagne) throw new AppError('Campagne introuvable', 404);
  if (!campagne.accesParCode) throw new AppError("Cette campagne n'utilise pas l'accès par code", 400);

  const codes = (campagne.codes || []).map((c) => ({ code: c.code, used: c.used, usedAt: c.usedAt }));
  return sendSuccess(res, {
    data: {
      matiere: campagne.matiere,
      classe: campagne.classe,
      total: codes.length,
      utilises: codes.filter((c) => c.used).length,
      codes,
    },
  });
});
