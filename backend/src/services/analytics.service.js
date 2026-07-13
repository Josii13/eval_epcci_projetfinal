import mongoose from 'mongoose';
import { Reponse } from '../models/Reponse.js';
import { Campagne } from '../models/Campagne.js';
import { Enseignant } from '../models/Enseignant.js';

/* ============================================================
 *  SIAD — Systeme d'aide a la decision
 *  Methodes 100% transparentes : agregats, regression lineaire
 *  (moindres carres) pour la prevision, et moteur de regles pour
 *  la recommandation. Aucune boite noire.
 * ============================================================ */

const lookupCampagne = [
  { $lookup: { from: 'campagnes', localField: 'campagne', foreignField: '_id', as: 'campagne' } },
  { $unwind: '$campagne' },
];

const SEUIL_FIABILITE = 10; // nb de reponses minimal pour une decision "fiable"

/**
 * Regression lineaire simple (moindres carres) sur des points {x, y}.
 * Retourne la pente, l'ordonnee, la prevision du point suivant et le R2.
 */
export const regressionLineaire = (points) => {
  const n = points.length;
  if (n < 2) return { pente: 0, prevision: points[0]?.y ?? null, r2: null, fiable: false };

  const sx = points.reduce((s, p) => s + p.x, 0);
  const sy = points.reduce((s, p) => s + p.y, 0);
  const sxy = points.reduce((s, p) => s + p.x * p.y, 0);
  const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
  const denom = n * sxx - sx * sx;
  const pente = denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
  const ordonnee = (sy - pente * sx) / n;

  const moyY = sy / n;
  const ssTot = points.reduce((s, p) => s + (p.y - moyY) ** 2, 0);
  const ssRes = points.reduce((s, p) => s + (p.y - (ordonnee + pente * p.x)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;

  const xNext = points[n - 1].x + 1;
  let prevision = ordonnee + pente * xNext;
  prevision = Math.max(0, Math.min(4, prevision)); // borne sur l'echelle /4

  return {
    pente: Number(pente.toFixed(3)),
    prevision: Number(prevision.toFixed(2)),
    r2: Number(Math.max(0, r2).toFixed(2)),
    fiable: n >= 2,
  };
};

/**
 * Moteur de decision (regles) — retourne categorie, libelle, actions et priorite.
 */
export const evaluerDecision = ({ moyenne, pente, participation, nombre }) => {
  const fiable = nombre >= SEUIL_FIABILITE;
  const enBaisse = pente <= -0.15;
  const enHausse = pente >= 0.15;

  let categorie;
  if (moyenne >= 3.5) categorie = 'EXCELLENCE';
  else if (moyenne >= 2.5) categorie = enBaisse ? 'SURVEILLANCE' : 'MAINTIEN';
  else if (moyenne >= 1.5) categorie = 'ACCOMPAGNEMENT';
  else categorie = 'ALERTE';

  // Score de risque 0-100 : deficit de note (poids fort) + tendance negative + faible participation
  const deficit = ((4 - moyenne) / 4) * 65;
  const risqueTendance = pente < 0 ? Math.min(-pente, 1) * 22 : 0;
  const risqueParticipation = participation < 50 ? ((50 - participation) / 50) * 13 : 0;
  const risque = Math.round(Math.max(0, Math.min(100, deficit + risqueTendance + risqueParticipation)));

  const CATALOGUE = {
    EXCELLENCE: {
      libelle: 'Excellence',
      actions: ['Valoriser (mention, rôle de référent pédagogique)', 'Capitaliser sur ses bonnes pratiques'],
    },
    MAINTIEN: {
      libelle: 'Maintien',
      actions: ['Reconduction standard', 'Fixer des objectifs de progression légers'],
    },
    SURVEILLANCE: {
      libelle: 'Surveillance',
      actions: ['Entretien de suivi', 'Réévaluation prioritaire à la prochaine campagne'],
    },
    ACCOMPAGNEMENT: {
      libelle: 'Accompagnement',
      actions: ['Plan de formation ciblé sur les critères faibles', 'Mentorat par un pair', 'Points de suivi mensuels'],
    },
    ALERTE: {
      libelle: 'Alerte',
      actions: ['Entretien avec la direction sous 2 semaines', 'Plan de redressement formel', 'Envisager une réaffectation'],
    },
  };

  return {
    categorie,
    libelle: CATALOGUE[categorie].libelle,
    actions: CATALOGUE[categorie].actions,
    risque,
    tendance: enBaisse ? 'BAISSE' : enHausse ? 'HAUSSE' : 'STABLE',
    fiable,
  };
};

/**
 * Construit la chronologie annee par annee d'un ensemble de reponses agregees
 * (deja groupees par annee) : trie par date de debut, indexe pour la regression.
 */
const construireTimeline = (parAnnee) => {
  const tri = parAnnee
    .filter((a) => a.annee)
    .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
  return tri.map((a, i) => ({
    x: i,
    annee: a.libelle,
    moyenne: Number(a.moyenne.toFixed(2)),
    nombre: a.nombre,
  }));
};

/**
 * Tableau d'aide a la decision : tous les enseignants evalues avec
 * moyenne, tendance, prevision, risque et recommandation.
 */
export const getDecisionBoard = async () => {
  const rows = await Reponse.aggregate([
    ...lookupCampagne,
    {
      $group: {
        _id: { enseignant: '$campagne.enseignant', annee: '$campagne.anneeAcademique' },
        moyenne: { $avg: '$moyenneReponse' },
        nombre: { $sum: 1 },
      },
    },
    { $lookup: { from: 'anneeacademiques', localField: '_id.annee', foreignField: '_id', as: 'annee' } },
    { $unwind: { path: '$annee', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$_id.enseignant',
        parAnnee: {
          $push: {
            annee: '$_id.annee',
            libelle: '$annee.libelle',
            dateDebut: '$annee.dateDebut',
            moyenne: '$moyenne',
            nombre: '$nombre',
          },
        },
        moyenneGlobale: { $avg: '$moyenne' },
        nombreTotal: { $sum: '$nombre' },
      },
    },
    { $lookup: { from: 'enseignants', localField: '_id', foreignField: '_id', as: 'enseignant' } },
    { $unwind: '$enseignant' },
  ]);

  // Participation par enseignant (toutes annees confondues)
  const parts = await Campagne.aggregate([
    { $match: { statut: { $in: ['ACTIVE', 'CLOTUREE', 'ARCHIVEE'] } } },
    {
      $group: {
        _id: '$enseignant',
        reponses: { $sum: '$nombreReponses' },
        attendues: { $sum: '$nombreReponsesAttendues' },
      },
    },
  ]);
  const partMap = new Map(parts.map((p) => [String(p._id), p.attendues ? (p.reponses / p.attendues) * 100 : 0]));

  const board = rows.map((r) => {
    const timeline = construireTimeline(r.parAnnee);
    const points = timeline.map((t) => ({ x: t.x, y: t.moyenne }));
    const forecast = regressionLineaire(points);
    const moyenne = Number(r.moyenneGlobale.toFixed(2));
    const participation = Math.round(partMap.get(String(r._id)) || 0);
    const decision = evaluerDecision({ moyenne, pente: forecast.pente, participation, nombre: r.nombreTotal });

    return {
      _id: r._id,
      nom: r.enseignant.nom,
      prenoms: r.enseignant.prenoms,
      specialite: r.enseignant.specialite,
      moyenne,
      moyenneActuelle: timeline[timeline.length - 1]?.moyenne ?? moyenne,
      nombreReponses: r.nombreTotal,
      participation,
      timeline,
      prevision: forecast.prevision,
      penteTendance: forecast.pente,
      r2: forecast.r2,
      ...decision,
    };
  });

  // Tri par risque decroissant (les cas prioritaires en tete)
  board.sort((a, b) => b.risque - a.risque);

  const synthese = {
    total: board.length,
    excellence: board.filter((b) => b.categorie === 'EXCELLENCE').length,
    maintien: board.filter((b) => b.categorie === 'MAINTIEN').length,
    surveillance: board.filter((b) => b.categorie === 'SURVEILLANCE').length,
    accompagnement: board.filter((b) => b.categorie === 'ACCOMPAGNEMENT').length,
    alerte: board.filter((b) => b.categorie === 'ALERTE').length,
    enBaisse: board.filter((b) => b.tendance === 'BAISSE').length,
    enHausse: board.filter((b) => b.tendance === 'HAUSSE').length,
    risqueMoyen: board.length ? Math.round(board.reduce((s, b) => s + b.risque, 0) / board.length) : 0,
  };

  return { synthese, board };
};

/**
 * Analyse detaillee d'un enseignant (fiche analytics).
 */
export const getEnseignantAnalytics = async (enseignantId) => {
  const id = new mongoose.Types.ObjectId(enseignantId);
  const enseignant = await Enseignant.findById(id).select('nom prenoms specialite email');
  if (!enseignant) return null;

  const campagnes = await Campagne.find({ enseignant: id }).select('_id anneeAcademique nombreReponses nombreReponsesAttendues');
  const campagneIds = campagnes.map((c) => c._id);

  const [parAnneeAgg, parCritere, parCategorie, parMatiere] = await Promise.all([
    // Moyenne par annee
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      ...lookupCampagne,
      {
        $group: {
          _id: '$campagne.anneeAcademique',
          moyenne: { $avg: '$moyenneReponse' },
          nombre: { $sum: 1 },
        },
      },
      { $lookup: { from: 'anneeacademiques', localField: '_id', foreignField: '_id', as: 'annee' } },
      { $unwind: { path: '$annee', preserveNullAndEmptyArrays: true } },
      { $project: { libelle: '$annee.libelle', dateDebut: '$annee.dateDebut', moyenne: 1, nombre: 1, annee: '$_id' } },
    ]),
    // Moyenne par critere
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      { $unwind: '$notes' },
      { $group: { _id: '$notes.critere', moyenne: { $avg: '$notes.valeur' }, nombre: { $sum: 1 } } },
      { $lookup: { from: 'criteres', localField: '_id', foreignField: '_id', as: 'critere' } },
      { $unwind: '$critere' },
      { $project: { libelle: '$critere.libelle', categorie: '$critere.categorie', moyenne: { $round: ['$moyenne', 2] }, nombre: 1 } },
      { $sort: { moyenne: -1 } },
    ]),
    // Moyenne par categorie
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      { $unwind: '$notes' },
      { $lookup: { from: 'criteres', localField: 'notes.critere', foreignField: '_id', as: 'critere' } },
      { $unwind: '$critere' },
      { $group: { _id: '$critere.categorie', moyenne: { $avg: '$notes.valeur' } } },
      { $project: { categorie: '$_id', moyenne: { $round: ['$moyenne', 2] }, _id: 0 } },
    ]),
    // Moyenne par matiere
    Reponse.aggregate([
      { $match: { campagne: { $in: campagneIds } } },
      ...lookupCampagne,
      { $group: { _id: '$campagne.matiere', moyenne: { $avg: '$moyenneReponse' }, nombre: { $sum: 1 } } },
      { $lookup: { from: 'matieres', localField: '_id', foreignField: '_id', as: 'matiere' } },
      { $unwind: '$matiere' },
      { $project: { code: '$matiere.code', libelle: '$matiere.libelle', moyenne: { $round: ['$moyenne', 2] }, nombre: 1 } },
      { $sort: { moyenne: -1 } },
    ]),
  ]);

  const timeline = construireTimeline(parAnneeAgg);
  const points = timeline.map((t) => ({ x: t.x, y: t.moyenne }));
  const forecast = regressionLineaire(points);

  const nombreTotal = timeline.reduce((s, t) => s + t.nombre, 0);
  const moyenneGlobale = nombreTotal
    ? Number((timeline.reduce((s, t) => s + t.moyenne * t.nombre, 0) / nombreTotal).toFixed(2))
    : 0;

  const totReponses = campagnes.reduce((s, c) => s + (c.nombreReponses || 0), 0);
  const totAttendues = campagnes.reduce((s, c) => s + (c.nombreReponsesAttendues || 0), 0);
  const participation = totAttendues ? Math.round((totReponses / totAttendues) * 100) : 0;

  const decision = evaluerDecision({ moyenne: moyenneGlobale, pente: forecast.pente, participation, nombre: nombreTotal });

  return {
    enseignant,
    moyenneGlobale,
    nombreCampagnes: campagneIds.length,
    nombreReponses: nombreTotal,
    participation,
    timeline,
    prevision: forecast.prevision,
    penteTendance: forecast.pente,
    r2: forecast.r2,
    previsionFiable: forecast.fiable,
    parCritere,
    parCategorie,
    parMatiere,
    ...decision,
  };
};
