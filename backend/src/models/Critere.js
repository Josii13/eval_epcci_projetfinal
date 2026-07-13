import mongoose from 'mongoose';

export const CATEGORIES_CRITERE = ['Pedagogie', 'Communication', 'Comportement', 'Organisation'];

const critereSchema = new mongoose.Schema(
  {
    libelle: { type: String, required: true, trim: true },
    categorie: {
      type: String,
      enum: CATEGORIES_CRITERE,
      default: 'Pedagogie',
    },
    poids: { type: Number, default: 1, min: 0.5, max: 5 },
    ordre: { type: Number, default: 0 },
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Critere = mongoose.model('Critere', critereSchema);
