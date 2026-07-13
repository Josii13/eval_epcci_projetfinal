import mongoose from 'mongoose';

const enseignantSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    prenoms: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    telephone: { type: String, trim: true },
    specialite: { type: String, required: true, trim: true },
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

enseignantSchema.index({ nom: 'text', prenoms: 'text', specialite: 'text' });

export const Enseignant = mongoose.model('Enseignant', enseignantSchema);
