import { z } from 'zod';
import { ROLES } from '../models/User.js';

const roleEnum = z.enum(Object.values(ROLES));

export const userCreateSchema = z.object({
  nom: z.string().min(1, 'Nom requis'),
  prenoms: z.string().min(1, 'Prenoms requis'),
  email: z.string().email('Email invalide'),
  role: roleEnum,
  password: z.string().min(6, 'Mot de passe : 6 caracteres minimum'),
  actif: z.boolean().optional(),
});

export const userUpdateSchema = z.object({
  nom: z.string().min(1).optional(),
  prenoms: z.string().min(1).optional(),
  role: roleEnum.optional(),
  actif: z.boolean().optional(),
});

export const resetPasswordSchema = z.object({
  nouveauMotDePasse: z.string().min(6, 'Mot de passe : 6 caracteres minimum'),
});
