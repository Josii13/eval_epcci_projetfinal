import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/error.js';
import { apiLimiter } from './middlewares/rateLimit.js';

const app = express();

// Securite
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Logs HTTP
if (!env.isProd) app.use(morgan('dev'));

// Healthcheck
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// Rate limiting global + routes API
app.use('/api/v1', apiLimiter, routes);

// 404 + gestion d'erreurs
app.use(notFound);
app.use(errorHandler);

export default app;
