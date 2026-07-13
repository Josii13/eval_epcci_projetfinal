import mongoose from 'mongoose';

const anneeSchema = new mongoose.Schema(
  {
    libelle: { type: String, required: true, unique: true, trim: true }, // ex: 2025-2026
    dateDebut: { type: Date, required: true },
    dateFin: { type: Date, required: true },
    active: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const AnneeAcademique = mongoose.model('AnneeAcademique', anneeSchema);
