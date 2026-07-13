import { z } from 'zod';
import { CATEGORIES_CRITERE } from '../models/Critere.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Identifiant invalide');

/* ---------- Enseignant ---------- */
export const enseignantCreateSchema = z.object({
  nom: z.string().min(1, 'Nom requis'),
  prenoms: z.string().min(1, 'Prenoms requis'),
  email: z.string().email('Email invalide'),
  telephone: z.string().optional().or(z.literal('')),
  specialite: z.string().min(1, 'Specialite requise'),
  actif: z.boolean().optional(),
});
export const enseignantUpdateSchema = enseignantCreateSchema.partial();

/* ---------- Matiere ---------- */
export const matiereCreateSchema = z.object({
  code: z.string().optional(), // genere automatiquement si absent
  libelle: z.string().min(1, 'Libelle requis'),
  volumeHoraire: z.coerce.number().min(0, 'Volume horaire invalide'),
  actif: z.boolean().optional(),
});
export const matiereUpdateSchema = matiereCreateSchema.partial();

/* ---------- Classe ---------- */
export const classeCreateSchema = z.object({
  filiere: z.string().min(1, 'Filiere requise'),
  niveau: z.string().min(1, 'Niveau requis'),
  effectif: z.coerce.number().min(1, 'Effectif invalide'),
  anneeAcademique: objectId.optional(),
  actif: z.boolean().optional(),
});
export const classeUpdateSchema = classeCreateSchema.partial();

/* ---------- Critere ---------- */
export const critereCreateSchema = z.object({
  libelle: z.string().min(1, 'Libelle requis'),
  categorie: z.enum(CATEGORIES_CRITERE).optional(),
  poids: z.coerce.number().min(0.5).max(5).optional(),
  ordre: z.coerce.number().optional(),
  actif: z.boolean().optional(),
});
export const critereUpdateSchema = critereCreateSchema.partial();

/* ---------- Annee academique ---------- */
export const anneeCreateSchema = z.object({
  libelle: z.string().min(1, 'Libelle requis'),
  dateDebut: z.coerce.date(),
  dateFin: z.coerce.date(),
  active: z.boolean().optional(),
});
export const anneeUpdateSchema = anneeCreateSchema.partial();

export { objectId };
