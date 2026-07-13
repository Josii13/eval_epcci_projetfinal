import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

/**
 * Envoi d'emails via Nodemailer.
 * Si SMTP n'est pas configure, on logue simplement (mode degrade).
 */
let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!env.smtp.host || !env.smtp.user) return null;
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  return transporter;
};

export const sendMail = async ({ to, subject, html }) => {
  const t = getTransporter();
  if (!t) {
    logger.warn(`[MAIL simule] a: ${to} | sujet: ${subject}`);
    return { simulated: true };
  }
  const info = await t.sendMail({ from: env.smtp.from, to, subject, html });
  logger.success(`Email envoye a ${to} (${info.messageId})`);
  return info;
};

export const buildLienEvaluationEmail = ({ enseignant, matiere, classe, lien }) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
    <h2 style="color:#1677ff">EPCCI - Evaluation d'enseignant</h2>
    <p>Bonjour,</p>
    <p>Une nouvelle campagne d'evaluation est ouverte :</p>
    <ul>
      <li><b>Enseignant :</b> ${enseignant}</li>
      <li><b>Matiere :</b> ${matiere}</li>
      <li><b>Classe :</b> ${classe}</li>
    </ul>
    <p>Merci de partager ce lien aux etudiants concernes :</p>
    <p><a href="${lien}" style="background:#1677ff;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Acceder a l'evaluation</a></p>
    <p style="color:#888;font-size:12px">${lien}</p>
  </div>
`;
