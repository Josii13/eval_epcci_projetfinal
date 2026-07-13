import mongoose from 'mongoose';

const matiereSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true, uppercase: true, trim: true },
    libelle: { type: String, required: true, trim: true },
    volumeHoraire: { type: Number, required: true, min: 0 },
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/**
 * Genere automatiquement un code unique a partir du libelle
 * si aucun code n'est fourni (ex: "Developpement Web" -> "DEV001").
 */
matiereSchema.pre('validate', async function generateCode(next) {
  if (this.code) return next();
  try {
    const base = (this.libelle || 'MAT')
      .normalize('NFD')
      .replace(/[^a-zA-Z]/g, '')
      .substring(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');

    let n = await this.constructor.countDocuments();
    let code;
    // Garantit l'unicite meme en cas de libelles proches
    do {
      n += 1;
      code = `${base}${String(n).padStart(3, '0')}`;
    } while (await this.constructor.exists({ code })); // eslint-disable-line no-await-in-loop

    this.code = code;
    return next();
  } catch (err) {
    return next(err);
  }
});

export const Matiere = mongoose.model('Matiere', matiereSchema);
