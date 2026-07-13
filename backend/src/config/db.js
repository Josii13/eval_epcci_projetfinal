import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

/**
 * Connexion a MongoDB Atlas via Mongoose.
 * Gere la reconnexion et l'arret propre du process.
 */
export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.mongoUri);
    logger.success(`MongoDB connecte : ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error(`Erreur de connexion MongoDB : ${error.message}`);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB deconnecte');
});

mongoose.connection.on('error', (err) => {
  logger.error(`Erreur MongoDB : ${err.message}`);
});

export const disconnectDB = async () => {
  await mongoose.connection.close();
  logger.info('Connexion MongoDB fermee');
};
