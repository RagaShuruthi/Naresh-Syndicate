import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadBaseDir = path.resolve(__dirname, '../../uploads');
const machineUploadsDir = path.join(uploadBaseDir, 'machines');
const docUploadsDir = path.join(uploadBaseDir, 'documents');

[uploadBaseDir, machineUploadsDir, docUploadsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const machineStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, machineUploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `machine-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  }
});

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, docUploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `doc-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  }
});

const allowedImageTypes = ['.jpg', '.jpeg', '.png', '.webp'];
const allowedDocTypes = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

export const uploadMachineImages = multer({
  storage: machineStorage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedImageTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image file format. Only JPG, PNG, and WebP are allowed.'));
    }
  }
});

export const uploadAppointmentDoc = multer({
  storage: docStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedDocTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only JPG, PNG, WebP, and PDF are allowed.'));
    }
  }
});
