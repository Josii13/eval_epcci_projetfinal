import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Identifiant invalide');

export const campagneCreateSchema = z.object({
  titre: z.string().optional(),
  enseignant: objectId,
  matiere: objectId,
  classe: objectId,
  anneeAcademique: objectId.optional(),
  accesParCode: z.boolean().optional(),
  criteres: z.array(objectId).min(1, 'Selectionnez au moins un critere'),
  dateEvaluation: z.coerce.date(),
  dateOuverture: z.coerce.date().optional(),
  dateCloture: z.coerce.date().optional(),
});

export const campagneUpdateSchema = campagneCreateSchema.partial();
