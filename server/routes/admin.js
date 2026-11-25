import express from 'express';
import db from '../db/database.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { uploadMachineImages } from '../middleware/upload.js';
import { logAuditEvent } from '../services/auditService.js';
import { validateAppointmentSlot, getAvailableSlotsForDate } from '../services/availabilityService.js';
import {
  notifyBookingStatusChange,
  notifyAppointmentStatusChange,
  retryNotificationById
} from '../services/notificationService.js';

const router = express.Router();

// Apply admin authentication to all admin routes
router.use(authenticateAdmin);

// ==========================================
// 1. DASHBOARD OVERVIEW METRICS
// ==========================================
router.get('/dashboard', (req, res) => {
  try {
    const totalMachines = db.prepare('SELECT COUNT(*) as count FROM machines WHERE is_archived = 0').get().count;
    const availableMachines = db.prepare("SELECT COUNT(*) as count FROM machines WHERE availability = 'Available' AND is_archived = 0").get().count;
    const reservedMachines = db.prepare("SELECT COUNT(*) as count FROM machines WHERE availability = 'Reserved' AND is_archived = 0").get().count;
    const unavailableMachines = db.prepare("SELECT COUNT(*) as count FROM machines WHERE availability = 'Unavailable' AND is_archived = 0").get().count;

    const pendingBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status = 'Pending'").get().count;
    const confirmedBookings = db.prepare("SELECT COUNT(*) as count FROM bookings WHERE status IN ('Approved', 'Confirmed')").get().count;

    const todayStr = new Date().toISOString().split('T')[0];
    const pendingAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'Pending'").get().count;
    const upcomingApprovedAppointments = db.prepare(`
      SELECT COUNT(*) as count 
      FROM appointments 
      WHERE status = 'Approved' AND visit_date >= ?
    `).get(todayStr).count;

    // Recent 5 bookings
    const recentBookings = db.prepare(`
      SELECT id, reference_no, machine_name, customer_name, customer_phone, status, created_at 
      FROM bookings 
      ORDER BY created_at DESC 
      LIMIT 5
    `).all();

    // Upcoming 5 appointments
    const upcomingVisits = db.prepare(`
      SELECT id, reference_no, machine_name, customer_name, customer_phone, visit_date, time_slot, status 
      FROM appointments 
      WHERE visit_date >= ?
      ORDER BY visit_date ASC, time_slot ASC 
      LIMIT 5
    `).all(todayStr);

    // Recent 5 audit actions
    const recentAudit = db.prepare(`
      SELECT id, username, action, entity_type, entity_id, created_at 
      FROM audit_logs 
      ORDER BY created_at DESC 
      LIMIT 5
    `).all();

    res.json({
      success: true,
      stats: {
        totalMachines,
        availableMachines,
        reservedMachines,
        unavailableMachines,
        pendingBookings,
        confirmedBookings,
        pendingAppointments,
        upcomingApprovedAppointments
      },
      recentBookings,
      upcomingVisits,
      recentAudit
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve dashboard metrics.' });
  }
});

// ==========================================
// 2. MACHINE MANAGEMENT (CRUD & IMAGES)
// ==========================================

// GET /api/admin/machines
router.get('/machines', (req, res) => {
  try {
    const { search = '', category = 'all', status = 'all', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ['is_archived = 0'];
    const params = [];

    if (search.trim()) {
      conditions.push('(name LIKE ? OR model_no LIKE ? OR id LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (category && category !== 'all') {
      conditions.push('category_id = ?');
      params.push(category);
    }

    if (status && status !== 'all') {
      conditions.push('availability = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM machines ${whereClause}`).get(...params);
    const totalCount = countRow ? countRow.total : 0;

    const machines = db.prepare(`
      SELECT id, slug, name, model_no, category_id, category_name, price, price_display, 
             availability, inventory_count, is_featured, is_published, created_at, updated_at
      FROM machines
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    // Attach primary image for each
    const machinesWithImages = machines.map(m => {
      const img = db.prepare(`
        SELECT image_url FROM machine_images 
        WHERE machine_id = ? 
        ORDER BY is_primary DESC, display_order ASC 
        LIMIT 1
      `).get(m.id);
      return {
        ...m,
        primary_image: img ? img.image_url : '/assets/products/singer-machine.jpg'
      };
    });

    res.json({
      success: true,
      machines: machinesWithImages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error in admin machines list:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve machines.' });
  }
});

// GET /api/admin/machines/:id
router.get('/machines/:id', (req, res) => {
  try {
    const machine = db.prepare('SELECT * FROM machines WHERE id = ?').get(req.params.id);
    if (!machine) {
      return res.status(404).json({ success: false, message: 'Machine not found.' });
    }

    const images = db.prepare(`
      SELECT id, image_url, is_primary, display_order 
      FROM machine_images 
      WHERE machine_id = ? 
      ORDER BY is_primary DESC, display_order ASC
    `).all(machine.id);

    const specs = db.prepare(`
      SELECT id, spec_title, spec_value, display_order 
      FROM machine_specs 
      WHERE machine_id = ? 
      ORDER BY display_order ASC
    `).all(machine.id);

    res.json({
      success: true,
      machine: {
        ...machine,
        images,
        specs
      }
    });
  } catch (err) {
    console.error('Error in admin get machine:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve machine details.' });
  }
});

// POST /api/admin/machines/upload-images
router.post('/machines/upload-images', uploadMachineImages.array('images', 8), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No images uploaded.' });
    }
    const uploadedUrls = req.files.map(f => `/uploads/machines/${f.filename}`);
    res.json({ success: true, uploadedUrls });
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ success: false, message: 'Failed to process image upload.' });
  }
});

// POST /api/admin/machines (Create new machine)
router.post('/machines', (req, res) => {
  try {
    const {
      name,
      model_no,
      category_id,
      description,
      detailed_description,
      manufacturer = 'Naresh Syndicate Certified',
      price = null,
      price_display = 'Contact for Price',
      availability = 'Available',
      inventory_count = 1,
      is_featured = 0,
      is_published = 1,
      images = [],
      specs = []
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Machine name is required.' });
    }

    if (!category_id) {
      return res.status(400).json({ success: false, message: 'Machine category must be selected.' });
    }

    // Lookup category name
    const cat = db.prepare('SELECT name FROM machine_categories WHERE id = ?').get(category_id);
    const category_name = cat ? cat.name : 'Sewing Machines';

    // Generate unique slug & ID
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    let slug = baseSlug;
    let counter = 1;
    while (db.prepare('SELECT id FROM machines WHERE slug = ?').get(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    const id = slug;
    const now = new Date().toISOString();

    const insertMachine = db.prepare(`
      INSERT INTO machines (
        id, slug, name, model_no, category_id, category_name, description,
        detailed_description, manufacturer, price, price_display, availability,
        inventory_count, is_featured, is_published, is_archived, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `);

    insertMachine.run(
      id,
      slug,
      name.trim(),
      model_no ? model_no.trim() : `NS-${Date.now().toString().slice(-4)}`,
      category_id,
      category_name,
      description || '',
      detailed_description || description || '',
      manufacturer,
      price ? parseFloat(price) : null,
      price_display || 'Contact for Price',
      availability,
      parseInt(inventory_count, 10) || 1,
      is_featured ? 1 : 0,
      is_published ? 1 : 0,
      now,
      now
    );

    // Insert Images
    if (Array.isArray(images) && images.length > 0) {
      const insertImg = db.prepare(`
        INSERT INTO machine_images (machine_id, image_url, is_primary, display_order, created_at)
        VALUES (?, ?, ?, ?, ?)
      `);
      images.forEach((img, idx) => {
        const url = typeof img === 'string' ? img : img.image_url;
        const isPrimary = (typeof img === 'object' && img.is_primary) || idx === 0 ? 1 : 0;
        insertImg.run(id, url, isPrimary, idx + 1, now);
      });
    } else {
      // Default placeholder if none provided
      db.prepare(`
        INSERT INTO machine_images (machine_id, image_url, is_primary, display_order, created_at)
        VALUES (?, ?, 1, 1, ?)
      `).run(id, '/assets/products/singer-machine.jpg', now);
    }

    // Insert Specs
    if (Array.isArray(specs) && specs.length > 0) {
      const insertSpec = db.prepare(`
        INSERT INTO machine_specs (machine_id, spec_title, spec_value, display_order)
        VALUES (?, ?, ?, ?)
      `);
      specs.forEach((s, idx) => {
        const title = typeof s === 'string' ? `Feature ${idx + 1}` : (s.spec_title || `Feature ${idx + 1}`);
        const value = typeof s === 'string' ? s : s.spec_value;
        if (value && value.trim()) {
          insertSpec.run(id, title, value.trim(), idx + 1);
        }
      });
    }

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'MACHINE_CREATED',
      entityType: 'MACHINE',
      entityId: id,
      details: { name, model_no, category_id, availability },
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Garment machine created successfully.',
      machineId: id,
      slug
    });
  } catch (err) {
    console.error('Error creating machine:', err);
    res.status(500).json({ success: false, message: 'Failed to create machine: ' + err.message });
  }
});

// PUT /api/admin/machines/:id (Update machine)
router.put('/machines/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM machines WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Machine not found.' });
    }

    const {
      name,
      model_no,
      category_id,
      description,
      detailed_description,
      manufacturer,
      price,
      price_display,
      availability,
      inventory_count,
      is_featured,
      is_published,
      images,
      specs
    } = req.body;

    const cat = category_id ? db.prepare('SELECT name FROM machine_categories WHERE id = ?').get(category_id) : null;
    const category_name = cat ? cat.name : existing.category_name;

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE machines SET
        name = COALESCE(?, name),
        model_no = COALESCE(?, model_no),
        category_id = COALESCE(?, category_id),
        category_name = COALESCE(?, category_name),
        description = COALESCE(?, description),
        detailed_description = COALESCE(?, detailed_description),
        manufacturer = COALESCE(?, manufacturer),
        price = ?,
        price_display = COALESCE(?, price_display),
        availability = COALESCE(?, availability),
        inventory_count = COALESCE(?, inventory_count),
        is_featured = COALESCE(?, is_featured),
        is_published = COALESCE(?, is_published),
        updated_at = ?
      WHERE id = ?
    `).run(
      name ? name.trim() : null,
      model_no ? model_no.trim() : null,
      category_id || null,
      category_name,
      description !== undefined ? description : null,
      detailed_description !== undefined ? detailed_description : null,
      manufacturer || null,
      price !== undefined ? (price ? parseFloat(price) : null) : existing.price,
      price_display || null,
      availability || null,
      inventory_count !== undefined ? parseInt(inventory_count, 10) : null,
      is_featured !== undefined ? (is_featured ? 1 : 0) : null,
      is_published !== undefined ? (is_published ? 1 : 0) : null,
      now,
      id
    );

    // Update images if provided
    if (Array.isArray(images)) {
      db.prepare('DELETE FROM machine_images WHERE machine_id = ?').run(id);
      const insertImg = db.prepare(`
        INSERT INTO machine_images (machine_id, image_url, is_primary, display_order, created_at)
        VALUES (?, ?, ?, ?, ?)
      `);
      images.forEach((img, idx) => {
        const url = typeof img === 'string' ? img : img.image_url;
        const isPrimary = (typeof img === 'object' && img.is_primary) || idx === 0 ? 1 : 0;
        insertImg.run(id, url, isPrimary, idx + 1, now);
      });
    }

    // Update specs if provided
    if (Array.isArray(specs)) {
      db.prepare('DELETE FROM machine_specs WHERE machine_id = ?').run(id);
      const insertSpec = db.prepare(`
        INSERT INTO machine_specs (machine_id, spec_title, spec_value, display_order)
        VALUES (?, ?, ?, ?)
      `);
      specs.forEach((s, idx) => {
        const title = typeof s === 'string' ? `Feature ${idx + 1}` : (s.spec_title || `Feature ${idx + 1}`);
        const value = typeof s === 'string' ? s : s.spec_value;
        if (value && value.trim()) {
          insertSpec.run(id, title, value.trim(), idx + 1);
        }
      });
    }

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'MACHINE_UPDATED',
      entityType: 'MACHINE',
      entityId: id,
      details: { name, availability, is_published },
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Machine details updated successfully.' });
  } catch (err) {
    console.error('Error updating machine:', err);
    res.status(500).json({ success: false, message: 'Failed to update machine: ' + err.message });
  }
});

// DELETE /api/admin/machines/:id (Soft-delete / Archive)
router.delete('/machines/:id', (req, res) => {
  try {
    const { id } = req.params;
    const now = new Date().toISOString();

    // Check if machine has active bookings
    const activeBookings = db.prepare(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE machine_id = ? AND status IN ('Pending', 'Approved', 'Confirmed')
    `).get(id).count;

    if (activeBookings > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot retire machine: there are ${activeBookings} active or pending booking requests associated with it. Please resolve or cancel them first.`
      });
    }

    // Soft delete to protect historical data integrity
    db.prepare(`
      UPDATE machines 
      SET is_archived = 1, is_published = 0, availability = 'Unavailable', updated_at = ? 
      WHERE id = ?
    `).run(now, id);

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'MACHINE_ARCHIVED',
      entityType: 'MACHINE',
      entityId: id,
      details: 'Machine archived / soft-deleted',
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Machine has been retired and removed from the active catalogue.' });
  } catch (err) {
    console.error('Error archiving machine:', err);
    res.status(500).json({ success: false, message: 'Failed to archive machine.' });
  }
});

// ==========================================
// 3. BOOKINGS MANAGEMENT
// ==========================================

// GET /api/admin/bookings
router.get('/bookings', (req, res) => {
  try {
    const { status = 'all', search = '', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search.trim()) {
      conditions.push('(reference_no LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR machine_name LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const totalCount = db.prepare(`SELECT COUNT(*) as total FROM bookings ${whereClause}`).get(...params).total;

    const bookings = db.prepare(`
      SELECT * FROM bookings 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    res.json({
      success: true,
      bookings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error listing bookings:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve booking requests.' });
  }
});

// GET /api/admin/bookings/:id
router.get('/bookings/:id', (req, res) => {
  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking request not found.' });
    }

    const history = db.prepare(`
      SELECT * FROM booking_history 
      WHERE booking_id = ? 
      ORDER BY created_at DESC
    `).all(booking.id);

    res.json({
      success: true,
      booking: {
        ...booking,
        history
      }
    });
  } catch (err) {
    console.error('Error getting booking detail:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve booking details.' });
  }
});

// PATCH /api/admin/bookings/:id/status
router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, internalNote, updateMachineAvailability } = req.body;

    const allowedStatuses = ['Pending', 'Approved', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status.' });
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking request not found.' });
    }

    const previousStatus = booking.status;
    const now = new Date().toISOString();

    // Perform state transition in a safe transaction
    db.exec('BEGIN TRANSACTION;');

    try {
      db.prepare(`
        UPDATE bookings 
        SET status = ?, internal_notes = COALESCE(?, internal_notes), updated_at = ? 
        WHERE id = ?
      `).run(status, internalNote || null, now, id);

      db.prepare(`
        INSERT INTO booking_history (booking_id, from_status, to_status, changed_by, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, previousStatus, status, req.user.username, internalNote || `Status changed to ${status}`, now);

      // Revalidate & update machine availability if requested or on approval
      if (updateMachineAvailability && (status === 'Approved' || status === 'Confirmed')) {
        // Mark machine as Reserved if currently Available
        db.prepare(`
          UPDATE machines 
          SET availability = 'Reserved', updated_at = ? 
          WHERE id = ? AND availability = 'Available'
        `).run(now, booking.machine_id);
      } else if (status === 'Cancelled' || status === 'Rejected') {
        // If there are no other active confirmed bookings for this machine, owner may want it Available
        const otherActive = db.prepare(`
          SELECT COUNT(*) as count FROM bookings 
          WHERE machine_id = ? AND id != ? AND status IN ('Approved', 'Confirmed')
        `).get(booking.machine_id, id).count;
        if (otherActive === 0) {
          db.prepare(`
            UPDATE machines 
            SET availability = 'Available', updated_at = ? 
            WHERE id = ? AND availability = 'Reserved'
          `).run(now, booking.machine_id);
        }
      }

      db.exec('COMMIT;');
    } catch (txErr) {
      db.exec('ROLLBACK;');
      throw txErr;
    }

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'BOOKING_STATUS_CHANGED',
      entityType: 'BOOKING',
      entityId: id,
      details: { referenceNo: booking.reference_no, from: previousStatus, to: status, note: internalNote },
      ipAddress: req.ip
    });

    // Notify customer asynchronously
    notifyBookingStatusChange(booking, status, internalNote).catch(e => {
      console.warn('[NOTIFICATION ERROR]', e.message);
    });

    res.json({
      success: true,
      message: `Booking ${booking.reference_no} status updated to ${status}.`,
      status
    });
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ success: false, message: 'Failed to update booking status.' });
  }
});

// ==========================================
// 4. SHOWROOM APPOINTMENT MANAGEMENT
// ==========================================

// GET /api/admin/appointments
router.get('/appointments', (req, res) => {
  try {
    const { status = 'all', search = '', date = '', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (date) {
      conditions.push('visit_date = ?');
      params.push(date);
    }

    if (search.trim()) {
      conditions.push('(reference_no LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR machine_name LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const totalCount = db.prepare(`SELECT COUNT(*) as total FROM appointments ${whereClause}`).get(...params).total;

    const appointments = db.prepare(`
      SELECT * FROM appointments 
      ${whereClause} 
      ORDER BY visit_date ASC, time_slot ASC 
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    res.json({
      success: true,
      appointments,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error listing appointments:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve appointments.' });
  }
});

// GET /api/admin/appointments/:id
router.get('/appointments/:id', (req, res) => {
  try {
    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const history = db.prepare(`
      SELECT * FROM appointment_history 
      WHERE appointment_id = ? 
      ORDER BY created_at DESC
    `).all(appointment.id);

    res.json({
      success: true,
      appointment: {
        ...appointment,
        history
      }
    });
  } catch (err) {
    console.error('Error getting appointment detail:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve appointment details.' });
  }
});

// PATCH /api/admin/appointments/:id/status
router.patch('/appointments/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, internalNote } = req.body;

    const allowedStatuses = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid appointment status.' });
    }

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Double-booking check: If approving, make sure the slot still has capacity
    if (status === 'Approved') {
      const slotValidation = validateAppointmentSlot(appointment.visit_date, appointment.time_slot);
      if (!slotValidation.valid) {
        return res.status(409).json({
          success: false,
          message: `Cannot approve: ${slotValidation.message}. Please use the Reschedule action to propose an alternative slot.`
        });
      }
    }

    const previousStatus = appointment.status;
    const now = new Date().toISOString();

    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare(`
        UPDATE appointments 
        SET status = ?, internal_notes = COALESCE(?, internal_notes), updated_at = ? 
        WHERE id = ?
      `).run(status, internalNote || null, now, id);

      db.prepare(`
        INSERT INTO appointment_history (appointment_id, from_status, to_status, changed_by, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, previousStatus, status, req.user.username, internalNote || `Status changed to ${status}`, now);

      db.exec('COMMIT;');
    } catch (txErr) {
      db.exec('ROLLBACK;');
      throw txErr;
    }

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'APPOINTMENT_STATUS_CHANGED',
      entityType: 'APPOINTMENT',
      entityId: id,
      details: { referenceNo: appointment.reference_no, from: previousStatus, to: status, note: internalNote },
      ipAddress: req.ip
    });

    notifyAppointmentStatusChange(appointment, status, internalNote).catch(e => {
      console.warn('[NOTIFICATION ERROR]', e.message);
    });

    res.json({
      success: true,
      message: `Appointment ${appointment.reference_no} status changed to ${status}.`,
      status
    });
  } catch (err) {
    console.error('Error updating appointment status:', err);
    res.status(500).json({ success: false, message: 'Failed to update appointment status.' });
  }
});

// POST /api/admin/appointments/:id/reschedule
router.post('/appointments/:id/reschedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { newDate, newTimeSlot, reason } = req.body;

    if (!newDate || !newTimeSlot) {
      return res.status(400).json({ success: false, message: 'New date and time slot are required.' });
    }

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Validate new slot
    const slotValidation = validateAppointmentSlot(newDate, newTimeSlot);
    if (!slotValidation.valid) {
      return res.status(409).json({ success: false, message: slotValidation.message });
    }

    const now = new Date().toISOString();
    const oldSlotNote = `Rescheduled from ${appointment.visit_date} (${appointment.time_slot}) to ${newDate} (${newTimeSlot}). Reason: ${reason || 'Showroom scheduling update'}`;

    db.exec('BEGIN TRANSACTION;');
    try {
      db.prepare(`
        UPDATE appointments 
        SET visit_date = ?, time_slot = ?, status = 'Rescheduled', 
            internal_notes = COALESCE(?, internal_notes), updated_at = ? 
        WHERE id = ?
      `).run(newDate, newTimeSlot, reason || null, now, id);

      db.prepare(`
        INSERT INTO appointment_history (appointment_id, from_status, to_status, changed_by, note, created_at)
        VALUES (?, ?, 'Rescheduled', ?, ?, ?)
      `).run(id, appointment.status, req.user.username, oldSlotNote, now);

      db.exec('COMMIT;');
    } catch (txErr) {
      db.exec('ROLLBACK;');
      throw txErr;
    }

    logAuditEvent({
      userId: req.user.id,
      username: req.user.username,
      action: 'APPOINTMENT_RESCHEDULED',
      entityType: 'APPOINTMENT',
      entityId: id,
      details: { referenceNo: appointment.reference_no, fromDate: appointment.visit_date, toDate: newDate, toSlot: newTimeSlot },
      ipAddress: req.ip
    });

    const updatedAppointment = {
      ...appointment,
      visit_date: newDate,
      time_slot: newTimeSlot,
      status: 'Rescheduled'
    };

    notifyAppointmentStatusChange(updatedAppointment, 'Rescheduled', reason).catch(e => {
      console.warn('[NOTIFICATION ERROR]', e.message);
    });

    res.json({
      success: true,
      message: `Appointment ${appointment.reference_no} rescheduled to ${newDate} at ${newTimeSlot}.`,
      appointment: updatedAppointment
    });
  } catch (err) {
    console.error('Error rescheduling appointment:', err);
    res.status(500).json({ success: false, message: 'Failed to reschedule appointment.' });
  }
});

// ==========================================
// 5. VISITING HOURS & BLACKOUT DATES CONFIG
// ==========================================

// GET /api/admin/visiting-hours
router.get('/visiting-hours', (req, res) => {
  try {
    const config = db.prepare('SELECT * FROM visiting_hours_config ORDER BY day_of_week ASC').all();
    const blockedDates = db.prepare('SELECT * FROM blocked_dates ORDER BY blocked_date ASC').all();
    res.json({ success: true, config, blockedDates });
  } catch (err) {
    console.error('Error fetching visiting hours:', err);
    res.status(500).json({ success: false, message: 'Failed to load scheduling config.' });
  }
});

// PUT /api/admin/visiting-hours/:dayOfWeek
router.put('/visiting-hours/:dayOfWeek', (req, res) => {
  try {
    const { dayOfWeek } = req.params;
    const { isOpen, openTime, closeTime, slotDurationMins, maxCapacityPerSlot } = req.body;

    db.prepare(`
      UPDATE visiting_hours_config SET
        is_open = COALESCE(?, is_open),
        open_time = COALESCE(?, open_time),
        close_time = COALESCE(?, close_time),
        slot_duration_mins = COALESCE(?, slot_duration_mins),
        max_capacity_per_slot = COALESCE(?, max_capacity_per_slot)
      WHERE day_of_week = ?
    `).run(
      isOpen !== undefined ? (isOpen ? 1 : 0) : null,
      openTime || null,
      closeTime || null,
      slotDurationMins ? parseInt(slotDurationMins, 10) : null,
      maxCapacityPerSlot ? parseInt(maxCapacityPerSlot, 10) : null,
      parseInt(dayOfWeek, 10)
    );

    res.json({ success: true, message: 'Visiting hours updated successfully.' });
  } catch (err) {
    console.error('Error updating visiting hours:', err);
    res.status(500).json({ success: false, message: 'Failed to update visiting hours.' });
  }
});

// POST /api/admin/blocked-dates
router.post('/blocked-dates', (req, res) => {
  try {
    const { blockedDate, reason } = req.body;
    if (!blockedDate || !/^\d{4}-\d{2}-\d{2}$/.test(blockedDate)) {
      return res.status(400).json({ success: false, message: 'Valid date (YYYY-MM-DD) is required.' });
    }

    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO blocked_dates (blocked_date, reason, created_at)
      VALUES (?, ?, ?)
      ON CONFLICT(blocked_date) DO UPDATE SET reason = excluded.reason
    `).run(blockedDate, reason || 'Showroom Holiday / Maintenance', now);

    res.status(201).json({ success: true, message: `Showroom blocked for ${blockedDate}.` });
  } catch (err) {
    console.error('Error adding blocked date:', err);
    res.status(500).json({ success: false, message: 'Failed to add blackout date.' });
  }
});

// DELETE /api/admin/blocked-dates/:id
router.delete('/blocked-dates/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM blocked_dates WHERE id = ?').run(req.params.id);
    res.json({ success: true, message: 'Blackout date removed.' });
  } catch (err) {
    console.error('Error removing blocked date:', err);
    res.status(500).json({ success: false, message: 'Failed to delete blackout date.' });
  }
});

// ==========================================
// 6. NOTIFICATIONS LOGS & RETRY
// ==========================================

// GET /api/admin/notifications
router.get('/notifications', (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const totalCount = db.prepare(`SELECT COUNT(*) as total FROM notifications ${whereClause}`).get(...params).total;

    const notifications = db.prepare(`
      SELECT id, channel, recipient, subject, reference_no, status, provider, provider_msg_id, error_message, retry_count, created_at, sent_at
      FROM notifications 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    res.json({
      success: true,
      notifications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error listing notifications:', err);
    res.status(500).json({ success: false, message: 'Failed to load notifications outbox.' });
  }
});

// POST /api/admin/notifications/:id/retry
router.post('/notifications/:id/retry', async (req, res) => {
  try {
    const result = await retryNotificationById(req.params.id);
    res.json({ success: true, message: 'Notification retry processed.', result });
  } catch (err) {
    console.error('Error retrying notification:', err);
    res.status(500).json({ success: false, message: 'Retry failed: ' + err.message });
  }
});

// ==========================================
// 6b. ENQUIRIES
// ==========================================

// GET /api/admin/enquiries
router.get('/enquiries', (req, res) => {
  try {
    const { status = 'all', search = '', page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search.trim()) {
      conditions.push('(reference_no LIKE ? OR name LIKE ? OR phone LIKE ? OR machine_name LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const totalCount = db.prepare(`SELECT COUNT(*) as total FROM enquiries ${whereClause}`).get(...params).total;

    const enquiries = db.prepare(`
      SELECT * FROM enquiries 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    res.json({
      success: true,
      enquiries,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error listing enquiries:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve enquiries.' });
  }
});

// PATCH /api/admin/enquiries/:id/status
router.patch('/enquiries/:id/status', (req, res) => {
  try {
    const { status, internalNotes } = req.body;
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE enquiries SET
        status = COALESCE(?, status),
        internal_notes = COALESCE(?, internal_notes),
        updated_at = ?
      WHERE id = ?
    `).run(status || null, internalNotes || null, now, req.params.id);

    res.json({ success: true, message: 'Enquiry updated successfully.' });
  } catch (err) {
    console.error('Error updating enquiry status:', err);
    res.status(500).json({ success: false, message: 'Failed to update enquiry status.' });
  }
});

// ==========================================
// 7. AUDIT LOGS
// ==========================================

// GET /api/admin/audit-logs
router.get('/audit-logs', (req, res) => {
  try {
    const { page = 1, limit = 25 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const offset = (pageNum - 1) * limitNum;

    const totalCount = db.prepare('SELECT COUNT(*) as total FROM audit_logs').get().total;

    const logs = db.prepare(`
      SELECT * FROM audit_logs 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `).all(limitNum, offset);

    res.json({
      success: true,
      logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    res.status(500).json({ success: false, message: 'Failed to load audit logs.' });
  }
});

export default router;
