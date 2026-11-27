import express from 'express';
import db from '../db/database.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { uploadAppointmentDoc } from '../middleware/upload.js';
import { generateReferenceNumber, getAvailableSlotsForDate, validateAppointmentSlot } from '../services/availabilityService.js';
import { notifyNewAppointment } from '../services/notificationService.js';

const router = express.Router();

// GET /api/appointments/available-slots?date=YYYY-MM-DD
router.get('/available-slots', (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ success: false, message: 'Date parameter (YYYY-MM-DD) is required.' });
  }

  const result = getAvailableSlotsForDate(date);
  if (result.error) {
    return res.status(400).json({ success: false, message: result.error });
  }

  res.json({
    success: true,
    ...result
  });
});

// POST /api/appointments - Submit showroom inspection request
router.post('/', rateLimiter({ windowMs: 60 * 1000, max: 10, message: 'Too many appointment requests. Please try again in a minute.' }), (req, res) => {
  uploadAppointmentDoc.single('attachment')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'File upload error.' });
    }

    try {
      const {
        customerName,
        customerPhone,
        customerEmail,
        companyName,
        machineId,
        visitDate,
        timeSlot,
        notes
      } = req.body;

      if (!customerName || !customerName.trim()) {
        return res.status(400).json({ success: false, message: 'Customer name is required.' });
      }

      if (!customerPhone || !customerPhone.trim()) {
        return res.status(400).json({ success: false, message: 'Valid contact phone number is required.' });
      }

      if (!visitDate || !timeSlot) {
        return res.status(400).json({ success: false, message: 'Visit date and time slot must be selected.' });
      }

      // Revalidate slot against real capacity and business hours
      const slotValidation = validateAppointmentSlot(visitDate, timeSlot);
      if (!slotValidation.valid) {
        return res.status(400).json({ success: false, message: slotValidation.message });
      }

      // Verify machine if specified
      let resolvedMachineId = null;
      let machineName = 'General Showroom Machinery';
      if (machineId && machineId !== 'general') {
        const m = db.prepare('SELECT id, name FROM machines WHERE id = ?').get(machineId);
        if (m) {
          resolvedMachineId = m.id;
          machineName = m.name;
        }
      }

      const referenceNo = generateReferenceNumber('GMA');
      const now = new Date().toISOString();

      let attachmentPath = null;
      let attachmentName = null;
      if (req.file) {
        attachmentPath = `/uploads/documents/${req.file.filename}`;
        attachmentName = req.file.originalname;
      }

      const insertStmt = db.prepare(`
        INSERT INTO appointments (
          reference_no, machine_id, machine_name, customer_name, customer_phone,
          customer_email, company_name, visit_date, time_slot, notes,
          attachment_path, attachment_name, status, internal_notes,
          original_date, original_time_slot, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?)
      `);

      const result = insertStmt.run(
        referenceNo,
        resolvedMachineId,
        machineName,
        customerName.trim(),
        customerPhone.trim(),
        customerEmail ? customerEmail.trim() : null,
        companyName ? companyName.trim() : null,
        visitDate,
        timeSlot,
        notes ? notes.trim() : null,
        attachmentPath,
        attachmentName,
        'Customer showroom visit request submitted',
        visitDate,
        timeSlot,
        now,
        now
      );

      const appointmentId = result.lastInsertRowid;

      // Record initial history
      db.prepare(`
        INSERT INTO appointment_history (appointment_id, from_status, to_status, changed_by, note, created_at)
        VALUES (?, NULL, 'Pending', 'Customer', 'Customer requested showroom visit appointment', ?)
      `).run(appointmentId, now);

      const fullAppointment = {
        id: appointmentId,
        reference_no: referenceNo,
        machine_id: resolvedMachineId,
        machine_name: machineName,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail ? customerEmail.trim() : null,
        company_name: companyName ? companyName.trim() : null,
        visit_date: visitDate,
        time_slot: timeSlot,
        notes: notes ? notes.trim() : null,
        attachment_path: attachmentPath,
        attachment_name: attachmentName,
        status: 'Pending'
      };

      // Asynchronous notification
      notifyNewAppointment(fullAppointment).catch(e => {
        console.warn('[NOTIFICATION BACKGROUND ERROR]', e.message);
      });

      const ownerPhone = (process.env.OWNER_PHONE || '919942915099').replace(/[^0-9]/g, '');
      const waVisitText = [
        `*SHOWROOM VISIT APPOINTMENT*`,
        `--------------------------------------------`,
        `*Appointment Ref:* ${referenceNo}`,
        `*Scheduled Date:* ${visitDate}`,
        `*Time Slot:* ${timeSlot}`,
        `*Machine to Inspect:* ${machineName || 'General Showroom Machinery'}`,
        ``,
        `*Visitor Details:*`,
        `• *Name:* ${fullAppointment.customer_name}`,
        `• *Phone:* ${fullAppointment.customer_phone}`,
        fullAppointment.customer_email ? `• *Email:* ${fullAppointment.customer_email}` : null,
        fullAppointment.company_name ? `• *Company:* ${fullAppointment.company_name}` : null,
        fullAppointment.notes ? `• *Notes:* ${fullAppointment.notes}` : null,
        `--------------------------------------------`,
        `_Sent via Naresh & Naresh Syndicate Website_`
      ].filter(Boolean).join('\n');

      const whatsappUrl = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(waVisitText)}`;

      res.status(201).json({
        success: true,
        referenceNo,
        whatsappUrl,
        message: 'Showroom visit request registered successfully. Our team will confirm your slot shortly.',
        appointment: fullAppointment
      });
    } catch (err) {
      console.error('Error submitting appointment:', err);
      res.status(500).json({ success: false, message: 'Server error while processing your visit request.' });
    }
  });
});

// GET /api/appointments/track/:referenceNo - Customer appointment status inquiry
router.get('/track/:referenceNo', (req, res) => {
  try {
    const { referenceNo } = req.params;
    const appointment = db.prepare(`
      SELECT reference_no, machine_id, machine_name, customer_name, visit_date, 
             time_slot, status, created_at, updated_at
      FROM appointments 
      WHERE reference_no = ?
    `).get(referenceNo.trim());

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'No showroom visit found for reference number ' + referenceNo });
    }

    const history = db.prepare(`
      SELECT to_status, note, created_at 
      FROM appointment_history 
      WHERE appointment_id = (SELECT id FROM appointments WHERE reference_no = ?)
      ORDER BY created_at ASC
    `).all(referenceNo.trim());

    res.json({
      success: true,
      appointment: {
        ...appointment,
        history
      }
    });
  } catch (err) {
    console.error('Error tracking appointment:', err);
    res.status(500).json({ success: false, message: 'Server error while tracking appointment.' });
  }
});

export default router;
