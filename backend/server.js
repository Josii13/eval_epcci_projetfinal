import app from './src/app.js';
import { env } from './src/config/env.js';
import { connectDB, disconnectDB } from './src/config/db.js';
import { logger } from './src/utils/logger.js';

const start = async () => {
  await connectDB();

  const server = app.listen(env.port, () => {
    logger.success(`Serveur demarre sur http://localhost:${env.port} [${env.nodeEnv}]`);
    logger.info(`API disponible sur http://localhost:${env.port}/api/v1`);
  });

  const shutdown = async (signal) => {
    logger.warn(`${signal} recu, arret en cours...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => {
    logger.error(`Rejet non gere : ${err.message}`);
  });
};

start();
