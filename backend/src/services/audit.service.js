import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

/**
 * Enregistre une action dans le journal d'audit (non bloquant).
 */
export const logAction = async ({ user, action, entite, entiteId, details, ip }) => {
  try {
    await AuditLog.create({
      user: user?._id || user || null,
      action,
      entite,
      entiteId,
      details,
      ip,
    });
  } catch (err) {
    logger.warn(`Audit non enregistre : ${err.message}`);
  }
};
