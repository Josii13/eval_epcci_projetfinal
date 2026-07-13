import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    critere: { type: mongoose.Schema.Types.ObjectId, ref: 'Critere', required: true },
    valeur: { type: Number, required: true, min: 1, max: 4 }, // Insuffisant=1 ... Excellent=4
  },
  { _id: false }
);

const reponseSchema = new mongoose.Schema(
  {
    campagne: { type: mongoose.Schema.Types.ObjectId, ref: 'Campagne', required: true, index: true },
    notes: {
      type: [noteSchema],
      validate: [(v) => v.length > 0, 'Au moins une note est requise'],
    },
    commentaire: { type: String, trim: true, maxlength: 1000 },
    moyenneReponse: { type: Number, min: 1, max: 4 },
    fingerprint: { type: String }, // hash IP+User-Agent : anti double-vote
  },
  { timestamps: true }
);

// Un meme "appareil" ne peut voter qu'une fois par campagne
reponseSchema.index({ campagne: 1, fingerprint: 1 }, { unique: true, sparse: true });

// Calcul de la moyenne (ponderee par le poids des criteres) avant sauvegarde
reponseSchema.methods.calculerMoyenne = function calculerMoyenne(poidsParCritere = {}) {
  let sommePonderee = 0;
  let sommePoids = 0;
  this.notes.forEach((n) => {
    const poids = poidsParCritere[n.critere.toString()] || 1;
    sommePonderee += n.valeur * poids;
    sommePoids += poids;
  });
  this.moyenneReponse = sommePoids > 0 ? Number((sommePonderee / sommePoids).toFixed(2)) : 0;
  return this.moyenneReponse;
};

export const Reponse = mongoose.model('Reponse', reponseSchema);
