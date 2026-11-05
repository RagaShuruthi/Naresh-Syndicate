import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/database.js';
import { JWT_SECRET, authenticateAdmin } from '../middleware/auth.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { logAuditEvent } from '../services/auditService.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', rateLimiter({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many login attempts. Please try again after 15 minutes.' }), (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE username = ? OR email = ?').get(username, username);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    logAuditEvent({
      username: username || 'unknown',
      action: 'LOGIN_FAILED',
      entityType: 'AUTH',
      details: 'Failed credentials attempt',
      ipAddress: req.ip
    });
    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  }

  // Issue JWT Token valid for 24 hours
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  logAuditEvent({
    userId: user.id,
    username: user.username,
    action: 'LOGIN_SUCCESS',
    entityType: 'AUTH',
    details: 'Administrator logged in successfully',
    ipAddress: req.ip
  });

  res.json({
    success: true,
    message: 'Login successful.',
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

// GET /api/auth/me
router.get('/me', authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// POST /api/auth/change-password
router.post('/change-password', authenticateAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current password and new password are required.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.user.id);

  if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(400).json({ success: false, message: 'Current password does not match.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const newHash = bcrypt.hashSync(newPassword, salt);
  const now = new Date().toISOString();

  db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newHash, now, user.id);

  logAuditEvent({
    userId: user.id,
    username: user.username,
    action: 'PASSWORD_CHANGED',
    entityType: 'AUTH',
    details: 'Administrator updated account password',
    ipAddress: req.ip
  });

  res.json({ success: true, message: 'Password updated successfully.' });
});

export default router;
