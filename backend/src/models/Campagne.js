import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export const STATUTS_CAMPAGNE = ['BROUILLON', 'ACTIVE', 'CLOTUREE', 'ARCHIVEE'];

const campagneSchema = new mongoose.Schema(
  {
    titre: { type: String, trim: true },
    enseignant: { type: mongoose.Schema.Types.ObjectId, ref: 'Enseignant', required: true },
    matiere: { type: mongoose.Schema.Types.ObjectId, ref: 'Matiere', required: true },
    classe: { type: mongoose.Schema.Types.ObjectId, ref: 'Classe', required: true },
    anneeAcademique: { type: mongoose.Schema.Types.ObjectId, ref: 'AnneeAcademique' },
    criteres: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Critere', required: true }],

    dateEvaluation: { type: Date, required: true },
    dateOuverture: { type: Date },
    dateCloture: { type: Date },

    statut: { type: String, enum: STATUTS_CAMPAGNE, default: 'BROUILLON' },
    token: { type: String, unique: true, sparse: true },

    // Anti-fraude (opt-in) : chaque etudiant recoit un code individuel a usage unique.
    accesParCode: { type: Boolean, default: false },
    codes: {
      type: [
        {
          code: { type: String },
          used: { type: Boolean, default: false },
          usedAt: { type: Date },
        },
      ],
      select: false, // jamais renvoye par defaut (ni au public ni dans les listes)
      default: undefined,
    },

    nombreReponsesAttendues: { type: Number, default: 0 },
    nombreReponses: { type: Number, default: 0 },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Genere un token unique lors de l'activation
campagneSchema.methods.genererToken = function genererToken() {
  this.token = uuidv4();
  return this.token;
};

// Lien public complet a partir de l'URL du frontend
campagneSchema.virtual('lienPublic').get(function lienPublic() {
  return this.token ? `/evaluation/${this.token}` : null;
});

campagneSchema.set('toJSON', { virtuals: true });
campagneSchema.set('toObject', { virtuals: true });

export const Campagne = mongoose.model('Campagne', campagneSchema);
