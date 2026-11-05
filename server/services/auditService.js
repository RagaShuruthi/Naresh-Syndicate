import db from '../db/database.js';

export function logAuditEvent({ userId = null, username = 'System', action, entityType, entityId = null, details = null, ipAddress = null }) {
  try {
    const now = new Date().toISOString();
    const detailsStr = typeof details === 'object' ? JSON.stringify(details) : details;
    db.prepare(`
      INSERT INTO audit_logs (user_id, username, action, entity_type, entity_id, details, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, username, action, entityType, entityId ? String(entityId) : null, detailsStr, ipAddress, now);
  } catch (err) {
    console.warn('[AUDIT LOG WARNING] Failed to record audit log:', err.message);
  }
}
