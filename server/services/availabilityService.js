import db from '../db/database.js';
import crypto from 'node:crypto';

export function generateReferenceNumber(prefix = 'GMB') {
  const year = new Date().getFullYear();
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex characters
  return `${prefix}-${year}-${randomChars}`;
}

export function getAvailableSlotsForDate(dateStr) {
  // Validate format YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { error: 'Invalid date format. Expected YYYY-MM-DD' };
  }

  const targetDate = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (targetDate < today) {
    return { error: 'Cannot book appointments for past dates' };
  }

  // Check blocked dates
  const blocked = db.prepare('SELECT reason FROM blocked_dates WHERE blocked_date = ?').get(dateStr);
  if (blocked) {
    return {
      date: dateStr,
      isOpen: false,
      reason: blocked.reason || 'Showroom is closed on this date for maintenance/holiday.',
      slots: []
    };
  }

  const dayOfWeek = targetDate.getDay();
  const config = db.prepare('SELECT * FROM visiting_hours_config WHERE day_of_week = ?').get(dayOfWeek);

  if (!config || !config.is_open) {
    return {
      date: dateStr,
      isOpen: false,
      reason: `Showroom is closed on ${config ? config.day_name : 'this day'}.`,
      slots: []
    };
  }

  // Parse open and close times
  const [openHour, openMin] = config.open_time.split(':').map(Number);
  const [closeHour, closeMin] = config.close_time.split(':').map(Number);
  const duration = config.slot_duration_mins || 60;
  const maxCapacity = config.max_capacity_per_slot || 2;

  const totalOpenMinutes = openHour * 60 + openMin;
  const totalCloseMinutes = closeHour * 60 + closeMin;

  const generatedSlots = [];

  for (let mins = totalOpenMinutes; mins + duration <= totalCloseMinutes; mins += duration) {
    const startH = Math.floor(mins / 60);
    const startM = mins % 60;
    const endH = Math.floor((mins + duration) / 60);
    const endM = (mins + duration) % 60;

    const formatTime = (h, m) => {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayH = h % 12 === 0 ? 12 : h % 12;
      const displayM = m < 10 ? `0${m}` : m;
      return `${displayH}:${displayM} ${ampm}`;
    };

    const slotLabel = `${formatTime(startH, startM)} - ${formatTime(endH, endM)}`;

    // Query booked count for this slot on this date (Approved and Pending count towards capacity)
    const countRow = db.prepare(`
      SELECT COUNT(*) as bookedCount 
      FROM appointments 
      WHERE visit_date = ? 
        AND time_slot = ? 
        AND status IN ('Pending', 'Approved')
    `).get(dateStr, slotLabel);

    const bookedCount = countRow ? countRow.bookedCount : 0;
    const available = bookedCount < maxCapacity;

    generatedSlots.push({
      slot: slotLabel,
      bookedCount,
      maxCapacity,
      remainingCapacity: Math.max(0, maxCapacity - bookedCount),
      available
    });
  }

  return {
    date: dateStr,
    dayName: config.day_name,
    isOpen: true,
    slots: generatedSlots
  };
}

export function validateAppointmentSlot(dateStr, slotLabel) {
  const result = getAvailableSlotsForDate(dateStr);
  if (result.error) return { valid: false, message: result.error };
  if (!result.isOpen) return { valid: false, message: result.reason };

  const matchedSlot = result.slots.find(s => s.slot === slotLabel);
  if (!matchedSlot) {
    return { valid: false, message: 'Invalid time slot specified for this date.' };
  }

  if (!matchedSlot.available) {
    return { valid: false, message: 'The selected time slot is fully booked. Please choose another time.' };
  }

  return { valid: true };
}
