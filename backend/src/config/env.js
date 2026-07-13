import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralisation et validation des variables d'environnement.
 * Le serveur refuse de demarrer si une variable critique est absente.
 */
const required = ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  // eslint-disable-next-line no-console
  console.error(`\n[CONFIG] Variables d'environnement manquantes : ${missing.join(', ')}`);
  console.error("Copiez .env.example vers .env et renseignez les valeurs.\n");
  process.exit(1);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  mongoUri: process.env.MONGODB_URI,

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  },

  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || 'EPCCI Evaluation <no-reply@epcci.ci>',
  },

  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@epcci.ci',
    password: process.env.ADMIN_PASSWORD || 'Admin@2026',
  },

  isProd: process.env.NODE_ENV === 'production',
};
