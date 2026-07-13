import mongoose from 'mongoose';
import { Reponse } from '../models/Reponse.js';
import { Campagne } from '../models/Campagne.js';
import { Enseignant } from '../models/Enseignant.js';
import { Matiere } from '../models/Matiere.js';

/**
 * Etape commune : joint chaque reponse a sa campagne.
 */
const lookupCampagne = [
  {
    $lookup: {
      from: 'campagnes',
      localField: 'campagne',
      foreignField: '_id',
      as: 'campagne',
    },
  },
  { $unwind: '$campagne' },
];

/**
 * Filtre optionnel sur l'annee academique (a appliquer APRES lookupCampagne).
 * Retourne un tableau d'etapes ([] si aucune annee fournie).
 */
const matchAnnee = (anneeId) =>
  anneeId
    ? [{ $match: { 'campagne.anneeAcademique': new mongoose.Types.ObjectId(anneeId) } }]
    : [];

/** Filtre direct sur une collection Campagne (pour countDocuments/find). */
const campagneAnneeFilter = (anneeId) =>
  anneeId ? { anneeAcademique: new mongoose.Types.ObjectId(anneeId) } : {};

/**
 * Statistiques generales du tableau de bord (scopees par annee si fournie).
 */
export const getDashboardStats = async (anneeId) => {
  const ma = matchAnnee(anneeId);

  const [totalReponsesAgg, campagnesAvecReponses, enseignantsEvalues, matieresEvaluees, moyenneGlobaleAgg] =
    await Promise.all([
      Reponse.aggregate([...lookupCampagne, ...ma, { $count: 'n' }]),
      Campagne.countDocuments({ nombreReponses: { $gt: 0 }, ...campagneAnneeFilter(anneeId) }),
      Reponse.aggregate([...lookupCampagne, ...ma, { $group: { _id: '$campagne.enseignant' } }, { $count: 'n' }]),
      Reponse.aggregate([...lookupCampagne, ...ma, { $group: { _id: '$campagne.matiere' } }, { $count: 'n' }]),
      Reponse.aggregate([...lookupCampagne, ...ma, { $group: { _id: null, moy: { $avg: '$moyenneReponse' } } }]),
    ]);

  return {
    totalEvaluations: campagnesAvecReponses, // campagnes ayant recu des reponses
    totalReponses: totalReponsesAgg[0]?.n || 0,
    totalEnseignantsEvalues: enseignantsEvalues[0]?.n || 0,
    totalMatieresEvaluees: matieresEvaluees[0]?.n || 0,
    moyenneGlobale: Number((moyenneGlobaleAgg[0]?.moy || 0).toFixed(2)),
    totalEnseignants: await Enseignant.countDocuments({ actif: true }),
    totalMatieres: await Matiere.countDocuments({ actif: true }),
  };
};

/**
 * Moyenne + nombre d'evaluations par enseignant (tous, tries).
 */
export const getStatsParEnseignant = async (anneeId) =>
  Reponse.aggregate([
    ...lookupCampagne,
    ...matchAnnee(anneeId),
    {
      $group: {
        _id: '$campagne.enseignant',
        moyenne: { $avg: '$moyenneReponse' },
        nombreReponses: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'enseignants',
        localField: '_id',
        foreignField: '_id',
        as: 'enseignant',
      },
    },
    { $unwind: '$enseignant' },
    {
      $project: {
        _id: 1,
        nom: '$enseignant.nom',
        prenoms: '$enseignant.prenoms',
        specialite: '$enseignant.specialite',
        moyenne: { $round: ['$moyenne', 2] },
        nombreReponses: 1,
      },
    },
    { $sort: { moyenne: -1 } },
  ]);

/**
 * Classement : Top N meilleurs et Top N moins bien notes.
 */
export const getClassement = async (limit = 5, anneeId) => {
  const tous = await getStatsParEnseignant(anneeId);
  return {
    meilleurs: tous.slice(0, limit),
    moinsBien: [...tous].reverse().slice(0, limit),
  };
};

/**
 * Moyenne par matiere.
 */
export const getStatsParMatiere = async (anneeId) =>
  Reponse.aggregate([
    ...lookupCampagne,
    ...matchAnnee(anneeId),
    {
      $group: {
        _id: '$campagne.matiere',
        moyenne: { $avg: '$moyenneReponse' },
        nombreReponses: { $sum: 1 },
      },
    },
    { $lookup: { from: 'matieres', localField: '_id', foreignField: '_id', as: 'matiere' } },
    { $unwind: '$matiere' },
    {
      $project: {
        code: '$matiere.code',
        libelle: '$matiere.libelle',
        moyenne: { $round: ['$moyenne', 2] },
        nombreReponses: 1,
      },
    },
    { $sort: { moyenne: -1 } },
  ]);

/**
 * Nombre d'evaluations (reponses) par classe.
 */
export const getStatsParClasse = async (anneeId) =>
  Reponse.aggregate([
    ...lookupCampagne,
    ...matchAnnee(anneeId),
    {
      $group: {
        _id: '$campagne.classe',
        nombreReponses: { $sum: 1 },
        moyenne: { $avg: '$moyenneReponse' },
      },
    },
    { $lookup: { from: 'classes', localField: '_id', foreignField: '_id', as: 'classe' } },
    { $unwind: '$classe' },
    {
      $project: {
        filiere: '$classe.filiere',
        niveau: '$classe.niveau',
        effectif: '$classe.effectif',
        nombreReponses: 1,
        moyenne: { $round: ['$moyenne', 2] },
      },
    },
    { $sort: { nombreReponses: -1 } },
  ]);

/**
 * Detail d'un enseignant : moyenne globale + moyenne par critere.
 */
export const getStatsEnseignant = async (enseignantId, anneeId) => {
  const id = new mongoose.Types.ObjectId(enseignantId);

  const campagnes = await Campagne.find({ enseignant: id, ...campagneAnneeFilter(anneeId) }).select('_id');
  const campagneIds = campagnes.map((c) => c._id);

  const [global, parCritere] = await Promise.all([
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      { $group: { _id: null, moyenne: { $avg: '$moyenneReponse' }, nombre: { $sum: 1 } } },
    ]),
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      { $unwind: '$notes' },
      { $group: { _id: '$notes.critere', moyenne: { $avg: '$notes.valeur' }, nombre: { $sum: 1 } } },
      { $lookup: { from: 'criteres', localField: '_id', foreignField: '_id', as: 'critere' } },
      { $unwind: '$critere' },
      {
        $project: {
          libelle: '$critere.libelle',
          categorie: '$critere.categorie',
          moyenne: { $round: ['$moyenne', 2] },
          nombre: 1,
        },
      },
      { $sort: { moyenne: -1 } },
    ]),
  ]);

  const enseignant = await Enseignant.findById(id).select('nom prenoms specialite email');

  return {
    enseignant,
    moyenneGlobale: Number((global[0]?.moyenne || 0).toFixed(2)),
    nombreReponses: global[0]?.nombre || 0,
    nombreCampagnes: campagneIds.length,
    parCritere,
  };
};

/**
 * Resultats detailles d'une campagne (repartition des appreciations + commentaires).
 */
export const getResultatsCampagne = async (campagneId) => {
  const id = new mongoose.Types.ObjectId(campagneId);
  const campagne = await Campagne.findById(id)
    .populate('enseignant', 'nom prenoms')
    .populate('matiere', 'code libelle')
    .populate('classe', 'filiere niveau effectif')
    .populate('criteres', 'libelle categorie')
    .populate('anneeAcademique', 'libelle');
  if (!campagne) return null;

  const [globale, parCritere, repartition, commentaires] = await Promise.all([
    Reponse.aggregate([
      { $match: { campagne: id } },
      { $group: { _id: null, moyenne: { $avg: '$moyenneReponse' }, nombre: { $sum: 1 } } },
    ]),
    Reponse.aggregate([
      { $match: { campagne: id } },
      { $unwind: '$notes' },
      { $group: { _id: '$notes.critere', moyenne: { $avg: '$notes.valeur' } } },
      { $lookup: { from: 'criteres', localField: '_id', foreignField: '_id', as: 'critere' } },
      { $unwind: '$critere' },
      { $project: { libelle: '$critere.libelle', moyenne: { $round: ['$moyenne', 2] } } },
    ]),
    Reponse.aggregate([
      { $match: { campagne: id } },
      { $unwind: '$notes' },
      { $group: { _id: '$notes.valeur', nombre: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Reponse.find({ campagne: id, commentaire: { $ne: '' } }).select('commentaire moyenneReponse createdAt'),
  ]);

  return {
    campagne,
    moyenneGlobale: Number((globale[0]?.moyenne || 0).toFixed(2)),
    nombreReponses: globale[0]?.nombre || 0,
    tauxParticipation: campagne.nombreReponsesAttendues
      ? Number((((globale[0]?.nombre || 0) / campagne.nombreReponsesAttendues) * 100).toFixed(1))
      : 0,
    parCritere,
    repartition, // [{ _id: 1..4, nombre }]
    commentaires,
  };
};
