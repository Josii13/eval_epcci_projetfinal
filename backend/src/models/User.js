import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ROLES = {
  ADMIN: 'ADMIN',
  RESPONSABLE: 'RESPONSABLE',
};

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    prenoms: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.RESPONSABLE,
    },
    actif: { type: Boolean, default: true },
    refreshTokenHash: { type: String, select: false },
    derniereConnexion: { type: Date },
  },
  { timestamps: true }
);

// Hash du mot de passe avant sauvegarde
userSchema.methods.setPassword = async function setPassword(plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
};

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.setRefreshToken = async function setRefreshToken(token) {
  this.refreshTokenHash = token ? await bcrypt.hash(token, 10) : null;
};

userSchema.methods.compareRefreshToken = function compareRefreshToken(token) {
  if (!this.refreshTokenHash) return Promise.resolve(false);
  return bcrypt.compare(token, this.refreshTokenHash);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.refreshTokenHash;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
