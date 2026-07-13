import mongoose from 'mongoose';

const classeSchema = new mongoose.Schema(
  {
    filiere: { type: String, required: true, trim: true },
    niveau: { type: String, required: true, trim: true },
    effectif: { type: Number, required: true, min: 1 },
    anneeAcademique: { type: mongoose.Schema.Types.ObjectId, ref: 'AnneeAcademique' },
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Classe = mongoose.model('Classe', classeSchema);
