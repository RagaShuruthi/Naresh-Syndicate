import express from 'express';
import db from '../db/database.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { generateReferenceNumber } from '../services/availabilityService.js';
import { notifyNewEnquiry } from '../services/notificationService.js';

const router = express.Router();
const OWNER_PHONE = process.env.OWNER_PHONE || '918946011364';

// POST /api/enquiries - Submit customer machinery enquiry
router.post('/', rateLimiter({ windowMs: 60 * 1000, max: 15, message: 'Too many enquiry requests. Please wait a moment.' }), async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      machineId,
      machineName,
      message
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide your name.' });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide a valid contact phone / WhatsApp number.' });
    }

    // Resolve machine name if machineId is given
    let resolvedMachineName = machineName || 'General Machinery & Spare Parts';
    if (machineId && machineId !== 'general-inquiry') {
      const machine = db.prepare('SELECT name FROM machines WHERE id = ?').get(machineId);
      if (machine) {
        resolvedMachineName = machine.name;
      }
    }

    const referenceNo = generateReferenceNumber('ENQ');
    const now = new Date().toISOString();

    const insertStmt = db.prepare(`
      INSERT INTO enquiries (
        reference_no, name, phone, email, machine_id, machine_name, message, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
    `);

    const result = insertStmt.run(
      referenceNo,
      name.trim(),
      phone.trim(),
      email ? email.trim() : null,
      machineId || 'general-inquiry',
      resolvedMachineName,
      message ? message.trim() : null,
      now,
      now
    );

    const enquiryRecord = {
      id: result.lastInsertRowid,
      reference_no: referenceNo,
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : null,
      machine_id: machineId || 'general-inquiry',
      machine_name: resolvedMachineName,
      message: message ? message.trim() : null,
      status: 'Pending',
      created_at: now
    };

    // Format WhatsApp prefilled message containing customer details
    const cleanPhone = OWNER_PHONE.replace(/[^0-9]/g, '');
    const waText = [
      `*NEW MACHINERY ENQUIRY - NARESH & NARESH SYNDICATE*`,
      `--------------------------------------------`,
      `*Ref No:* ${referenceNo}`,
      `*Customer Name:* ${enquiryRecord.name}`,
      `*Phone / WhatsApp:* ${enquiryRecord.phone}`,
      enquiryRecord.email ? `*Email:* ${enquiryRecord.email}` : null,
      `*Machine / Interest:* ${enquiryRecord.machine_name}`,
      enquiryRecord.message ? `*Customer Message:* ${enquiryRecord.message}` : null,
      `--------------------------------------------`,
      `_Sent via Naresh & Naresh Syndicate Website_`
    ].filter(Boolean).join('\n');

    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waText)}`;

    // Trigger asynchronous notifications
    notifyNewEnquiry(enquiryRecord).catch(err => {
      console.warn('[ENQUIRY NOTIFICATION ERROR]', err.message);
    });

    res.status(201).json({
      success: true,
      referenceNo,
      enquiryId: result.lastInsertRowid,
      whatsappUrl,
      message: 'Your enquiry has been registered. We are ready to assist you on WhatsApp and phone.',
      enquiry: enquiryRecord
    });
  } catch (err) {
    console.error('Error submitting enquiry:', err);
    res.status(500).json({ success: false, message: 'Server error while submitting enquiry.' });
  }
});

// GET /api/enquiries/track/:referenceNo - Customer enquiry tracking
router.get('/track/:referenceNo', (req, res) => {
  try {
    const { referenceNo } = req.params;
    const enquiry = db.prepare(`
      SELECT reference_no, name, phone, email, machine_name, message, status, created_at, updated_at
      FROM enquiries
      WHERE reference_no = ?
    `).get(referenceNo.trim());

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'No enquiry found for reference number ' + referenceNo });
    }

    res.json({ success: true, enquiry });
  } catch (err) {
    console.error('Error tracking enquiry:', err);
    res.status(500).json({ success: false, message: 'Server error while tracking enquiry.' });
  }
});

export default router;
