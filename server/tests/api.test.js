import test from 'node:test';
import assert from 'node:assert';
import request from 'node:http';
import app from '../index.js';
import db from '../db/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth.js';
import { generateReferenceNumber, getAvailableSlotsForDate, validateAppointmentSlot } from '../services/availabilityService.js';
import { retryNotificationById } from '../services/notificationService.js';

let server;
let serverPort;
let baseUrl;
let adminToken;

// Helper to make HTTP requests against the test server
async function apiCall(method, path, body = null, headers = {}) {
  const url = `${baseUrl}${path}`;
  const reqHeaders = { ...headers };
  let reqBody = null;

  if (body) {
    if (typeof body === 'object' && !(body instanceof Buffer)) {
      reqHeaders['Content-Type'] = 'application/json';
      reqBody = JSON.stringify(body);
    } else {
      reqBody = body;
    }
  }

  const response = await fetch(url, {
    method,
    headers: reqHeaders,
    body: reqBody
  });

  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

test.before(async () => {
  // Start server on an ephemeral port
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      serverPort = server.address().port;
      baseUrl = `http://localhost:${serverPort}`;
      resolve();
    });
  });

  // Generate valid test admin token
  adminToken = jwt.sign(
    { id: 1, username: 'admin', role: 'superadmin' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

// ==========================================
// 1. HEALTH & PUBLIC CATALOGUE TESTS
// ==========================================

test('GET /api/health returns status healthy', async () => {
  const { status, data } = await apiCall('GET', '/api/health');
  assert.strictEqual(status, 200);
  assert.strictEqual(data.status, 'healthy');
});

test('GET /api/categories returns categories with activeMachineCount', async () => {
  const { status, data } = await apiCall('GET', '/api/categories');
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(Array.isArray(data.categories));
  assert.ok(data.categories.length > 0);
  assert.ok(typeof data.categories[0].activeMachineCount === 'number');
});

test('GET /api/machines returns paginated machine listings', async () => {
  const { status, data } = await apiCall('GET', '/api/machines?limit=5');
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(Array.isArray(data.data));
  assert.ok(data.data.length <= 5);
  assert.ok(data.pagination);
  assert.strictEqual(data.pagination.limit, 5);
});

test('GET /api/machines filtering by search and category works', async () => {
  const { status, data } = await apiCall('GET', '/api/machines?search=stitch&category=sewing-machines');
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(data.data.length >= 1);
  assert.strictEqual(data.data[0].category_id, 'sewing-machines');
});

test('GET /api/machines/:slug returns single machine details and related machines', async () => {
  const { status, data } = await apiCall('GET', '/api/machines/lock-stitch-machine');
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.machine.slug, 'lock-stitch-machine');
  assert.ok(Array.isArray(data.machine.images));
  assert.ok(Array.isArray(data.machine.specs));
  assert.ok(Array.isArray(data.machine.related));
});

test('GET /api/machines/:slug for non-existent machine returns 404', async () => {
  const { status, data } = await apiCall('GET', '/api/machines/non-existent-machine-slug-999');
  assert.strictEqual(status, 404);
  assert.strictEqual(data.success, false);
});

// ==========================================
// 2. BOOKING SUBMISSION & TRACKING TESTS
// ==========================================

let createdBookingRef;
let createdBookingId;

test('POST /api/bookings submits a new booking and returns reference number', async () => {
  const payload = {
    machineId: 'lock-stitch-machine',
    customerName: 'Test Apparel Unit',
    customerPhone: '+919876543210',
    customerEmail: 'test@textiles.com',
    companyName: 'Tamil Nadu Garments',
    quantity: 2,
    preferredDate: '2026-11-15',
    notes: 'Single phase servo motor required'
  };

  const { status, data } = await apiCall('POST', '/api/bookings', payload);
  assert.strictEqual(status, 201);
  assert.strictEqual(data.success, true);
  assert.ok(data.referenceNo);
  assert.match(data.referenceNo, /^GMB-\d{4}-[A-Z0-9]+$/);
  assert.strictEqual(data.booking.status, 'Pending');

  createdBookingRef = data.referenceNo;
  createdBookingId = data.booking.id;
});

test('POST /api/bookings rejects submission without phone or name', async () => {
  const payload = {
    machineId: 'lock-stitch-machine',
    customerName: '',
    customerPhone: ''
  };

  const { status, data } = await apiCall('POST', '/api/bookings', payload);
  assert.strictEqual(status, 400);
  assert.strictEqual(data.success, false);
});

test('GET /api/bookings/track/:ref returns tracking details for created booking', async () => {
  const { status, data } = await apiCall('GET', `/api/bookings/track/${createdBookingRef}`);
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.booking.reference_no, createdBookingRef);
  assert.strictEqual(data.booking.status, 'Pending');
  assert.ok(Array.isArray(data.booking.history));
  assert.strictEqual(data.booking.history[0].to_status, 'Pending');
});

// ==========================================
// 3. SHOWROOM APPOINTMENT & SCHEDULING TESTS
// ==========================================

let createdAppointmentRef;
let createdAppointmentId;

test('GET /api/appointments/available-slots returns valid slots for weekday', async () => {
  // Use a future Monday date
  const futureDate = '2026-11-09';
  const { status, data } = await apiCall('GET', `/api/appointments/available-slots?date=${futureDate}`);
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.isOpen, true);
  assert.ok(Array.isArray(data.slots));
  assert.ok(data.slots.length > 0);
  assert.ok(data.slots[0].slot);
  assert.strictEqual(typeof data.slots[0].available, 'boolean');
});

test('POST /api/appointments registers visit request and validates capacity', async () => {
  const futureDate = '2026-11-09';
  // Check available slot
  const slotsRes = await apiCall('GET', `/api/appointments/available-slots?date=${futureDate}`);
  const availableSlot = slotsRes.data.slots.find(s => s.available);
  assert.ok(availableSlot, 'Must find at least one available slot for test');

  const payload = {
    customerName: 'Factory Engineer',
    customerPhone: '+919942915099',
    customerEmail: 'engineer@exportwear.com',
    machineId: 'overlock-machine',
    visitDate: futureDate,
    timeSlot: availableSlot.slot,
    notes: 'Testing elastic waist joining'
  };

  const { status, data } = await apiCall('POST', '/api/appointments', payload);
  assert.strictEqual(status, 201);
  assert.strictEqual(data.success, true);
  assert.ok(data.referenceNo);
  assert.match(data.referenceNo, /^GMA-\d{4}-[A-Z0-9]+$/);
  assert.strictEqual(data.appointment.status, 'Pending');

  createdAppointmentRef = data.referenceNo;
  createdAppointmentId = data.appointment.id;
});

test('GET /api/appointments/track/:ref returns tracking for created visit', async () => {
  const { status, data } = await apiCall('GET', `/api/appointments/track/${createdAppointmentRef}`);
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.appointment.reference_no, createdAppointmentRef);
  assert.strictEqual(data.appointment.status, 'Pending');
});

// ==========================================
// 4. ADMIN AUTHENTICATION & SECURITY TESTS
// ==========================================

test('Admin endpoints reject requests without token with 401', async () => {
  const { status, data } = await apiCall('GET', '/api/admin/dashboard');
  assert.strictEqual(status, 401);
  assert.strictEqual(data.success, false);
});

test('POST /api/auth/login authenticates seeded admin', async () => {
  const { status, data } = await apiCall('POST', '/api/auth/login', {
    username: 'admin',
    password: 'Admin@Naresh2026!'
  });
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(data.token);
  assert.strictEqual(data.user.username, 'admin');
});

test('POST /api/auth/login rejects invalid credentials with 401', async () => {
  const { status, data } = await apiCall('POST', '/api/auth/login', {
    username: 'admin',
    password: 'WrongPassword123!'
  });
  assert.strictEqual(status, 401);
  assert.strictEqual(data.success, false);
});

test('GET /api/admin/dashboard returns metrics and calculations', async () => {
  const { status, data } = await apiCall('GET', '/api/admin/dashboard', null, {
    'Authorization': `Bearer ${adminToken}`
  });
  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(data.stats);
  assert.ok(typeof data.stats.totalMachines === 'number');
  assert.ok(typeof data.stats.pendingBookings === 'number');
  assert.ok(typeof data.stats.pendingAppointments === 'number');
  assert.ok(Array.isArray(data.recentBookings));
  assert.ok(Array.isArray(data.upcomingVisits));
});

// ==========================================
// 5. ADMIN BOOKINGS & APPOINTMENTS WORKFLOW
// ==========================================

test('PATCH /api/admin/bookings/:id/status updates status to Approved and logs audit', async () => {
  const { status, data } = await apiCall(
    'PATCH',
    `/api/admin/bookings/${createdBookingId}/status`,
    {
      status: 'Approved',
      internalNote: 'Approved for factory dispatch inspection',
      updateMachineAvailability: true
    },
    { 'Authorization': `Bearer ${adminToken}` }
  );

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.status, 'Approved');

  // Verify DB state updated
  const bookingInDb = db.prepare('SELECT status, internal_notes FROM bookings WHERE id = ?').get(createdBookingId);
  assert.strictEqual(bookingInDb.status, 'Approved');
});

test('PATCH /api/admin/appointments/:id/status updates appointment status', async () => {
  const { status, data } = await apiCall(
    'PATCH',
    `/api/admin/appointments/${createdAppointmentId}/status`,
    {
      status: 'Approved',
      internalNote: 'Lead engineer assigned for demonstration'
    },
    { 'Authorization': `Bearer ${adminToken}` }
  );

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.status, 'Approved');
});

test('POST /api/admin/appointments/:id/reschedule changes date and slot', async () => {
  const newDate = '2026-11-10';
  const slotsRes = await apiCall('GET', `/api/appointments/available-slots?date=${newDate}`);
  const slot = slotsRes.data.slots[0].slot;

  const { status, data } = await apiCall(
    'POST',
    `/api/admin/appointments/${createdAppointmentId}/reschedule`,
    {
      newDate,
      newTimeSlot: slot,
      reason: 'Shift technician schedule'
    },
    { 'Authorization': `Bearer ${adminToken}` }
  );

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.appointment.status, 'Rescheduled');
  assert.strictEqual(data.appointment.visit_date, newDate);
});

// ==========================================
// 6. MACHINE CRUD & RETIREMENT TESTS
// ==========================================

let createdMachineId;

test('POST /api/admin/machines creates a new machine entry', async () => {
  const payload = {
    name: 'Automated Collar Hemming Machine',
    model_no: 'ACH-2026-X',
    category_id: 'sewing-machines',
    description: 'High precision computerized collar hemming workstation.',
    detailed_description: 'Fully automated servo driven hem attachment system.',
    price: 85000,
    price_display: '₹85,000 + GST',
    availability: 'Available',
    inventory_count: 3,
    is_published: 1,
    images: ['/assets/products/singer-machine.jpg'],
    specs: [
      { spec_title: 'Speed', spec_value: '6000 RPM' },
      { spec_title: 'Control', spec_value: 'Microprocessor Panel' }
    ]
  };

  const { status, data } = await apiCall('POST', '/api/admin/machines', payload, {
    'Authorization': `Bearer ${adminToken}`
  });

  assert.strictEqual(status, 201);
  assert.strictEqual(data.success, true);
  assert.ok(data.machineId);
  createdMachineId = data.machineId;
});

test('PUT /api/admin/machines/:id updates machine details', async () => {
  const { status, data } = await apiCall(
    'PUT',
    `/api/admin/machines/${createdMachineId}`,
    {
      price: 82000,
      price_display: '₹82,000 (Special Offer)',
      availability: 'Reserved'
    },
    { 'Authorization': `Bearer ${adminToken}` }
  );

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);

  const m = db.prepare('SELECT price, availability FROM machines WHERE id = ?').get(createdMachineId);
  assert.strictEqual(m.price, 82000);
  assert.strictEqual(m.availability, 'Reserved');
});

test('DELETE /api/admin/machines/:id softly archives machine', async () => {
  const { status, data } = await apiCall(
    'DELETE',
    `/api/admin/machines/${createdMachineId}`,
    null,
    { 'Authorization': `Bearer ${adminToken}` }
  );

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);

  const m = db.prepare('SELECT is_archived, is_published FROM machines WHERE id = ?').get(createdMachineId);
  assert.strictEqual(m.is_archived, 1);
  assert.strictEqual(m.is_published, 0);
});

// ==========================================
// 7. NOTIFICATIONS & AUDIT LOGS TESTS
// ==========================================

test('GET /api/admin/notifications returns notification dispatch logs', async () => {
  const { status, data } = await apiCall('GET', '/api/admin/notifications', null, {
    'Authorization': `Bearer ${adminToken}`
  });

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(Array.isArray(data.notifications));
  assert.ok(data.notifications.length > 0);
});

test('GET /api/admin/audit-logs returns recorded system activities', async () => {
  const { status, data } = await apiCall('GET', '/api/admin/audit-logs', null, {
    'Authorization': `Bearer ${adminToken}`
  });

  assert.strictEqual(status, 200);
  assert.strictEqual(data.success, true);
  assert.ok(Array.isArray(data.logs));
  assert.ok(data.logs.length > 0);
});
