import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

import { initDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';

import authRoutes from './routes/auth.js';
import machinesRoutes from './routes/machines.js';
import categoriesRoutes from './routes/categories.js';
import bookingsRoutes from './routes/bookings.js';
import appointmentsRoutes from './routes/appointments.js';
import enquiriesRoutes from './routes/enquiries.js';
import adminRoutes from './routes/admin.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database schema and initial data
initDatabase();
seedDatabase();

// Security and utility middleware
app.use(cors({
  origin: true,
  credentials: true
}));

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads (machines images and appointment attachments)
const uploadsDir = path.resolve(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Naresh & Naresh Syndicate Platform API',
    timestamp: new Date().toISOString()
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/machines', machinesRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/enquiries', enquiriesRoutes);
app.use('/api/admin', adminRoutes);

// Centralized error handling

// Serve React/Vite production frontend
const distDir = path.resolve(__dirname, '../dist');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  console.log('[FRONTEND] Serving production build from:', distDir);
} else {
  console.warn('[FRONTEND] dist directory not found:', distDir);
}

// 404 for undefined API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.originalUrl} not found.`
  });
});

// React Router SPA fallback
app.use((req, res, next) => {
  if (req.method !== 'GET' || !req.accepts('html')) {
    return next();
  }

  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next(err);
  });
});

// Centralized error handling (keep this last)
app.use((err, req, res, next) => {
  console.error('[UNHANDLED SERVER ERROR]', err);

  const status = err.status || 500;

  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error occurred.'
  });
});


// Start listener only if run as main script (not imported in test runner)
const isTestRunner = process.env.NODE_ENV === 'test' ||
  process.argv.some(arg => arg.includes('test')) ||
  process.env.npm_lifecycle_event === 'test';

if (!isTestRunner) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`Naresh & Naresh Syndicate Backend API running on port ${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log(`API base: http://localhost:${PORT}/api`);
    console.log(`====================================================`);
  });
}

export default app;
