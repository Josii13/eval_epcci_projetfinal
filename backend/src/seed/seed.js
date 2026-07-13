/**
 * Script d'initialisation de la base (Livrable 2).
 *   npm run seed           -> insere les donnees de demonstration
 *   npm run seed:destroy   -> vide toutes les collections
 */
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

import { User, ROLES } from '../models/User.js';
import { Enseignant } from '../models/Enseignant.js';
import { Matiere } from '../models/Matiere.js';
import { Classe } from '../models/Classe.js';
import { Critere } from '../models/Critere.js';
import { AnneeAcademique } from '../models/AnneeAcademique.js';
import { Campagne } from '../models/Campagne.js';
import { Reponse } from '../models/Reponse.js';

import {
  enseignantsData, matieresData, classesData, criteresData, anneesData,
} from './data.js';

const collections = [User, Enseignant, Matiere, Classe, Critere, AnneeAcademique, Campagne, Reponse];

const destroy = async () => {
  await Promise.all(collections.map((M) => M.deleteMany({})));
  logger.success('Toutes les collections ont ete videes.');
};

/** Genere un entier pseudo-aleatoire deterministe (pas de Math.random pour la reproductibilite). */
const pick = (min, max, seed) => min + (seed % (max - min + 1));

const seed = async () => {
  await destroy();

  // 1. Utilisateurs
  const admin = new User({
    nom: 'Administrateur', prenoms: 'EPCCI', email: env.admin.email, role: ROLES.ADMIN,
  });
  await admin.setPassword(env.admin.password);
  await admin.save();

  const respo = new User({
    nom: 'Fenahou', prenoms: 'Jahou', email: 'responsable@epcci.ci', role: ROLES.RESPONSABLE,
  });
  await respo.setPassword('Respo@2026');
  await respo.save();
  logger.success('Utilisateurs crees (admin + responsable).');

  // 2. Annees academiques (historique + annee active)
  const annees = await AnneeAcademique.insertMany(anneesData);
  const anneeActive = annees.find((a) => a.active) || annees[annees.length - 1];
  const anneePassee = annees.find((a) => !a.active) || annees[0];

  // 3. Referentiels (rattaches a l'annee active)
  const enseignants = await Enseignant.insertMany(enseignantsData);
  const matieres = await Matiere.insertMany(matieresData);
  const classes = await Classe.insertMany(
    classesData.map((c) => ({ ...c, anneeAcademique: anneeActive._id }))
  );
  const criteres = await Critere.insertMany(criteresData);
  logger.success(
    `Referentiels : ${enseignants.length} enseignants, ${matieres.length} matieres, ${classes.length} classes, ${criteres.length} criteres.`
  );

  // 4. Campagnes + reponses de demonstration
  const critereIds = criteres.map((c) => c._id);
  const poidsParCritere = {};
  criteres.forEach((c) => { poidsParCritere[c._id.toString()] = c.poids || 1; });

  let totalReponses = 0;

  // 6 campagnes : 2 sur l'annee passee + 4 sur l'annee active.
  // Les enseignants 0 et 1 sont evalues SUR LES DEUX ANNEES -> historique reel
  // permettant le calcul de tendance et de prevision.
  const ensIndexParIteration = [0, 1, 0, 1, 2, 3];
  for (let i = 0; i < 6; i += 1) {
    const enseignant = enseignants[ensIndexParIteration[i]];
    const matiere = matieres[i % matieres.length];
    const classe = classes[i % classes.length];

    const surAnneePassee = i < 2;
    const annee = surAnneePassee ? anneePassee : anneeActive;
    const statut = surAnneePassee ? 'CLOTUREE' : 'ACTIVE';
    const dateEvaluation = surAnneePassee ? new Date('2025-05-20') : new Date('2026-06-15');
    const dateOuverture = surAnneePassee ? new Date('2025-05-21') : new Date('2026-06-16');

    const campagne = await Campagne.create({
      titre: `Evaluation ${matiere.code} - ${classe.filiere}`,
      enseignant: enseignant._id,
      matiere: matiere._id,
      classe: classe._id,
      anneeAcademique: annee._id,
      criteres: critereIds,
      dateEvaluation,
      dateOuverture,
      dateCloture: surAnneePassee ? new Date('2025-06-05') : undefined,
      statut,
      nombreReponsesAttendues: classe.effectif,
      createdBy: admin._id,
    });
    campagne.genererToken();
    await campagne.save();

    // Genere des reponses (nombre et notes varient de facon deterministe)
    const nbReponses = pick(8, 18, (i + 1) * 7);
    const reponses = [];
    for (let r = 0; r < nbReponses; r += 1) {
      const notes = critereIds.map((cid, idx) => ({
        critere: cid,
        // Note entre 2 et 4, variant selon enseignant/critere/reponse
        valeur: pick(2, 4, (i * 13 + idx * 5 + r * 3)),
      }));
      const rep = new Reponse({
        campagne: campagne._id,
        notes,
        commentaire: r % 5 === 0 ? 'Tres bon enseignant, cours clair et structure.' : '',
        fingerprint: `seed-${campagne._id}-${r}`,
      });
      rep.calculerMoyenne(poidsParCritere);
      reponses.push(rep);
    }
    await Reponse.insertMany(reponses);
    campagne.nombreReponses = reponses.length;
    await campagne.save();
    totalReponses += reponses.length;
  }

  logger.success(`6 campagnes creees (2 annees) avec ${totalReponses} reponses au total.`);

  logger.info('--------------------------------------------------');
  logger.info(`  Admin       : ${env.admin.email} / ${env.admin.password}`);
  logger.info('  Responsable : responsable@epcci.ci / Respo@2026');
  logger.info('--------------------------------------------------');
};

const run = async () => {
  await connectDB();
  try {
    if (process.argv.includes('--destroy')) {
      await destroy();
    } else {
      await seed();
    }
  } catch (err) {
    logger.error(`Seed echoue : ${err.message}`);
    console.error(err);
  } finally {
    await disconnectDB();
    await mongoose.connection.close();
    process.exit(0);
  }
};

run();
