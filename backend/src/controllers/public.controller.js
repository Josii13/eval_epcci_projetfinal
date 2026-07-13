import crypto from 'crypto';
import { Campagne } from '../models/Campagne.js';
import { Reponse } from '../models/Reponse.js';
import { asyncHandler, sendSuccess, AppError } from '../utils/apiResponse.js';

const POPULATE = [
  { path: 'enseignant', select: 'nom prenoms specialite' },
  { path: 'matiere', select: 'code libelle' },
  { path: 'classe', select: 'filiere niveau' },
  { path: 'criteres', select: 'libelle categorie poids ordre', options: { sort: { ordre: 1 } } },
];

const buildFingerprint = (req) => {
  const raw = `${req.ip}|${req.headers['user-agent'] || ''}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
};

/**
 * GET /public/evaluation/:token
 * Renvoie le formulaire si la campagne est ACTIVE.
 */
export const getFormulaire = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findOne({ token: req.params.token }).populate(POPULATE);
  if (!campagne) throw new AppError('Lien invalide', 404);
  if (campagne.statut !== 'ACTIVE') {
    throw new AppError("Cette evaluation n'est pas ouverte ou a ete cloturee", 403);
  }

  return sendSuccess(res, {
    data: {
      campagneId: campagne._id,
      titre: campagne.titre,
      enseignant: campagne.enseignant,
      matiere: campagne.matiere,
      classe: campagne.classe,
      dateEvaluation: campagne.dateEvaluation,
      criteres: campagne.criteres,
      accesParCode: !!campagne.accesParCode,
    },
  });
});

/**
 * POST /public/evaluation/:token
 * Enregistre une reponse etudiant (anti double-vote par fingerprint).
 */
export const soumettre = asyncHandler(async (req, res) => {
  const campagne = await Campagne.findOne({ token: req.params.token })
    .select('+codes')
    .populate('criteres', 'poids');
  if (!campagne) throw new AppError('Lien invalide', 404);
  if (campagne.statut !== 'ACTIVE') throw new AppError("Evaluation fermee", 403);

  const { notes, commentaire, code } = req.body;
  if (!Array.isArray(notes) || notes.length === 0) {
    throw new AppError('Aucune note fournie', 400);
  }

  // Acces par code : reservation atomique d'un code non utilise
  let codeReserve = null;
  if (campagne.accesParCode) {
    if (!code || typeof code !== 'string') {
      throw new AppError("Un code d'accès est requis pour cette évaluation", 400);
    }
    const saisi = code.trim().toUpperCase();
    const claim = await Campagne.updateOne(
      { _id: campagne._id, codes: { $elemMatch: { code: saisi, used: false } } },
      { $set: { 'codes.$.used': true, 'codes.$.usedAt': new Date() } }
    );
    if (claim.modifiedCount === 0) {
      throw new AppError("Code d'accès invalide ou déjà utilisé", 409);
    }
    codeReserve = saisi;
  }

  // Verifie que tous les criteres de la campagne sont notes
  const criteresAttendus = campagne.criteres.map((c) => c._id.toString());
  const criteresNotes = notes.map((n) => String(n.critere));
  const manquants = criteresAttendus.filter((c) => !criteresNotes.includes(c));
  if (manquants.length > 0) {
    throw new AppError('Vous devez repondre a tous les criteres', 400);
  }

  // Validation des valeurs 1..4
  for (const n of notes) {
    if (![1, 2, 3, 4].includes(Number(n.valeur))) {
      throw new AppError('Valeur d appreciation invalide (attendu 1 a 4)', 400);
    }
  }

  // En mode "ouvert" (sans code) : anti-double-vote best-effort par empreinte (IP + UA).
  // En mode "code" : le code individuel garantit l'unicite, on n'utilise pas l'empreinte
  // (elle bloquerait a tort des etudiants au meme navigateur/reseau).
  const fingerprint = campagne.accesParCode ? undefined : buildFingerprint(req);
  if (fingerprint) {
    const dejaVote = await Reponse.findOne({ campagne: campagne._id, fingerprint });
    if (dejaVote) throw new AppError('Vous avez deja soumis cette evaluation', 409);
  }

  // Poids par critere pour la moyenne ponderee
  const poidsParCritere = {};
  campagne.criteres.forEach((c) => { poidsParCritere[c._id.toString()] = c.poids || 1; });

  const reponse = new Reponse({
    campagne: campagne._id,
    notes: notes.map((n) => ({ critere: n.critere, valeur: Number(n.valeur) })),
    commentaire,
    fingerprint,
  });
  reponse.calculerMoyenne(poidsParCritere);

  try {
    await reponse.save();
  } catch (err) {
    // Libere le code reserve si l'enregistrement echoue (evite un code "perdu")
    if (codeReserve) {
      await Campagne.updateOne(
        { _id: campagne._id, 'codes.code': codeReserve },
        { $set: { 'codes.$.used': false, 'codes.$.usedAt': null } }
      );
    }
    if (err.code === 11000) throw new AppError('Vous avez deja soumis cette evaluation', 409);
    throw err;
  }

  // Incremente le compteur de la campagne
  await Campagne.updateOne({ _id: campagne._id }, { $inc: { nombreReponses: 1 } });

  return sendSuccess(res, {
    message: 'Merci ! Votre evaluation a bien ete enregistree.',
    status: 201,
    data: { moyenneReponse: reponse.moyenneReponse },
  });
});
