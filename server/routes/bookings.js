import express from 'express';
import db from '../db/database.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { generateReferenceNumber } from '../services/availabilityService.js';
import { notifyNewBooking } from '../services/notificationService.js';

const router = express.Router();

// POST /api/bookings - Public customer booking submission
router.post('/', rateLimiter({ windowMs: 60 * 1000, max: 10, message: 'Too many booking requests. Please wait a minute before submitting again.' }), async (req, res) => {
  try {
    const {
      machineId,
      customerName,
      customerPhone,
      customerEmail,
      companyName,
      quantity = 1,
      preferredDate,
      notes,
      agreement
    } = req.body;

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ success: false, message: 'Customer name or company contact is required.' });
    }

    if (!customerPhone || !customerPhone.trim()) {
      return res.status(400).json({ success: false, message: 'Valid contact phone number is required.' });
    }

    if (!machineId) {
      return res.status(400).json({ success: false, message: 'Selected garment machinery model is required.' });
    }

    // Verify machine exists
    const machine = db.prepare('SELECT id, name, availability, is_published, is_archived FROM machines WHERE id = ?').get(machineId);

    if (!machine || machine.is_archived || !machine.is_published) {
      return res.status(404).json({ success: false, message: 'The selected machine is currently not active in our catalogue.' });
    }

    if (machine.availability === 'Unavailable') {
      return res.status(400).json({
        success: false,
        message: 'This machine is currently marked as Unavailable for reservations. Please contact our sales desk for lead times or alternative models.'
      });
    }

    const referenceNo = generateReferenceNumber('GMB');
    const now = new Date().toISOString();
    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const insertBooking = db.prepare(`
      INSERT INTO bookings (
        reference_no, machine_id, machine_name, customer_name, customer_phone,
        customer_email, company_name, quantity, preferred_date, notes,
        status, internal_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)
    `);

    const result = insertBooking.run(
      referenceNo,
      machine.id,
      machine.name,
      customerName.trim(),
      customerPhone.trim(),
      customerEmail ? customerEmail.trim() : null,
      companyName ? companyName.trim() : null,
      qty,
      preferredDate || null,
      notes ? notes.trim() : null,
      'Web inquiry booking submission',
      now,
      now
    );

    const bookingId = result.lastInsertRowid;

    // Record initial history
    db.prepare(`
      INSERT INTO booking_history (booking_id, from_status, to_status, changed_by, note, created_at)
      VALUES (?, NULL, 'Pending', 'Customer', 'Customer submitted online machine booking request', ?)
    `).run(bookingId, now);

    const fullBooking = {
      id: bookingId,
      reference_no: referenceNo,
      machine_id: machine.id,
      machine_name: machine.name,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_email: customerEmail ? customerEmail.trim() : null,
      company_name: companyName ? companyName.trim() : null,
      quantity: qty,
      preferred_date: preferredDate || null,
      notes: notes ? notes.trim() : null,
      status: 'Pending'
    };

    // Dispatch asynchronous notifications (owner & customer confirmation)
    notifyNewBooking(fullBooking).catch(err => {
      console.warn('[NOTIFICATION BACKGROUND ERROR]', err.message);
    });

    const ownerPhone = (process.env.OWNER_PHONE || '919942915099').replace(/[^0-9]/g, '');
    const waBookingText = [
      `*NEW MACHINE ORDER / CART BOOKING*`,
      `--------------------------------------------`,
      `*Booking Ref:* ${referenceNo}`,
      `*Machine:* ${machine.name}`,
      `*Quantity:* ${qty} unit(s)`,
      ``,
      `*Customer Details:*`,
      `• *Name:* ${fullBooking.customer_name}`,
      `• *Phone:* ${fullBooking.customer_phone}`,
      fullBooking.customer_email ? `• *Email:* ${fullBooking.customer_email}` : null,
      fullBooking.company_name ? `• *Company:* ${fullBooking.company_name}` : null,
      fullBooking.preferred_date ? `• *Target Date:* ${fullBooking.preferred_date}` : null,
      fullBooking.notes ? `• *Notes:* ${fullBooking.notes}` : null,
      `--------------------------------------------`,
      `_Sent via Naresh & Naresh Syndicate Website_`
    ].filter(Boolean).join('\n');

    const whatsappUrl = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(waBookingText)}`;

    res.status(201).json({
      success: true,
      referenceNo,
      whatsappUrl,
      message: 'Booking request registered successfully. Our Tirupur sales desk will review and contact you.',
      booking: fullBooking
    });
  } catch (err) {
    console.error('Error submitting booking:', err);
    res.status(500).json({ success: false, message: 'Server error while processing your booking. Please try again or call our showroom directly.' });
  }
});

// GET /api/bookings/track/:referenceNo - Customer status inquiry
router.get('/track/:referenceNo', (req, res) => {
  try {
    const { referenceNo } = req.params;
    const booking = db.prepare(`
      SELECT reference_no, machine_id, machine_name, customer_name, quantity, 
             preferred_date, status, created_at, updated_at
      FROM bookings 
      WHERE reference_no = ?
    `).get(referenceNo.trim());

    if (!booking) {
      return res.status(404).json({ success: false, message: 'No booking record found for reference number ' + referenceNo });
    }

    const history = db.prepare(`
      SELECT to_status, note, created_at 
      FROM booking_history 
      WHERE booking_id = (SELECT id FROM bookings WHERE reference_no = ?)
      ORDER BY created_at ASC
    `).all(referenceNo.trim());

    res.json({
      success: true,
      booking: {
        ...booking,
        history
      }
    });
  } catch (err) {
    console.error('Error tracking booking:', err);
    res.status(500).json({ success: false, message: 'Server error while tracking booking.' });
  }
});

export default router;
