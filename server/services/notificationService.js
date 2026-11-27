import db from '../db/database.js';

const OWNER_EMAIL = process.env.OWNER_EMAIL || 'Mail@nareshsyndicate.com';
const OWNER_PHONE = process.env.OWNER_PHONE || '+918946011364';

export async function logAndDispatchNotification({ channel, recipient, subject, body, referenceNo }) {
  const now = new Date().toISOString();
  let status = 'SENT';
  let provider = 'System-Console-Logger';
  let providerMsgId = `MSG-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  let errorMessage = null;

  try {
    if (channel === 'email') {
      if (process.env.RESEND_API_KEY) {
        provider = 'Resend';
        // If Resend API is configured, invoke HTTP fetch
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || 'Naresh Syndicate <notifications@nareshsyndicate.com>',
            to: recipient,
            subject: subject || 'Naresh & Naresh Syndicate Notification',
            text: body
          })
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Resend API dispatch failed');
        }
        providerMsgId = data.id || providerMsgId;
      } else {
        // Fallback: Truthful logging mode
        console.log(`[EMAIL DISPATCH - SIMULATED] To: ${recipient} | Subject: ${subject}\n${body}\n---`);
      }
    } else if (channel === 'whatsapp') {
      if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        provider = 'Twilio-WhatsApp';
        // Twilio integration
        const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
        const params = new URLSearchParams();
        params.append('From', process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886');
        params.append('To', recipient.startsWith('whatsapp:') ? recipient : `whatsapp:${recipient.replace(/[^0-9+]/g, '')}`);
        params.append('Body', body);

        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: params.toString()
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Twilio WhatsApp API dispatch failed');
        }
        providerMsgId = data.sid || providerMsgId;
      } else {
        // Fallback: Truthful logging mode
        console.log(`[WHATSAPP DISPATCH - SIMULATED] To: ${recipient} | Body: ${body}\n---`);
      }
    }
  } catch (err) {
    status = 'FAILED';
    errorMessage = err.message || 'Provider dispatch failed';
    console.warn(`[NOTIFICATION WARNING] Failed to deliver ${channel} to ${recipient}: ${errorMessage}`);
  }

  // Record outcome in notifications table
  const insertStmt = db.prepare(`
    INSERT INTO notifications (channel, recipient, subject, body, reference_no, status, provider, provider_msg_id, error_message, created_at, sent_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const result = insertStmt.run(
    channel,
    recipient,
    subject || null,
    body,
    referenceNo || null,
    status,
    provider,
    providerMsgId,
    errorMessage,
    now,
    status === 'SENT' ? now : null
  );

  return { id: result.lastInsertRowid, status, provider, providerMsgId, errorMessage };
}

// Booking Notifications
export async function notifyNewBooking(booking) {
  // 1. Owner Email Notification
  const ownerSubject = `[NEW BOOKING] ${booking.reference_no} - ${booking.machine_name} (${booking.customer_name})`;
  const ownerBody = `New Garment Machine Booking Request Received!

Reference: ${booking.reference_no}
Machine: ${booking.machine_name} (ID: ${booking.machine_id})
Quantity: ${booking.quantity || 1}
Customer: ${booking.customer_name}
Company: ${booking.company_name || 'N/A'}
Phone: ${booking.customer_phone}
Email: ${booking.customer_email || 'N/A'}
Preferred Date: ${booking.preferred_date || 'Earliest Available'}
Customer Notes: ${booking.notes || 'None'}
Status: PENDING REVIEW

Please login to the Admin Dashboard to review and confirm or reject this booking request.`;

  await logAndDispatchNotification({
    channel: 'email',
    recipient: OWNER_EMAIL,
    subject: ownerSubject,
    body: ownerBody,
    referenceNo: booking.reference_no
  });

  // 2. Customer Confirmation Email
  if (booking.customer_email) {
    const custSubject = `Booking Request Received: ${booking.reference_no} | Naresh & Naresh Syndicate`;
    const custBody = `Dear ${booking.customer_name},

Thank you for your machine booking request with Naresh & Naresh Syndicate, Tirupur.

Booking Details:
• Booking Reference: ${booking.reference_no}
• Machine: ${booking.machine_name}
• Requested Quantity: ${booking.quantity || 1}
• Preferred Date: ${booking.preferred_date || 'Earliest Available'}
• Current Status: PENDING REVIEW

Our team will review machine inventory and factory scheduling and get in touch with you at ${booking.customer_phone} shortly with quotation and delivery schedules.

Showroom & Technical Center:
Naresh & Naresh Syndicate
Near Usha Theatre, Tirupur, Tamil Nadu, India
Phone: ${OWNER_PHONE} | Email: ${OWNER_EMAIL}`;

    await logAndDispatchNotification({
      channel: 'email',
      recipient: booking.customer_email,
      subject: custSubject,
      body: custBody,
      referenceNo: booking.reference_no
    });
  }

  // 3. Customer WhatsApp notification (if customer phone provided)
  if (booking.customer_phone) {
    const waBody = `Hello ${booking.customer_name}, your booking request for *${booking.machine_name}* has been received (Ref: *${booking.reference_no}*). Status: *Pending Review*. Our sales desk at Naresh & Naresh Syndicate (Tirupur) will contact you shortly.`;
    await logAndDispatchNotification({
      channel: 'whatsapp',
      recipient: booking.customer_phone,
      body: waBody,
      referenceNo: booking.reference_no
    });
  }

  // 4. Owner WhatsApp notification with complete customer details
  const ownerWaBody = `*NEW MACHINE BOOKING / CART ORDER*\nRef: *${booking.reference_no}*\nMachine: *${booking.machine_name}*\nQty: ${booking.quantity || 1}\nCustomer: *${booking.customer_name}*\nPhone: *${booking.customer_phone}*${booking.customer_email ? `\nEmail: ${booking.customer_email}` : ''}${booking.company_name ? `\nCompany: ${booking.company_name}` : ''}${booking.preferred_date ? `\nTarget Date: ${booking.preferred_date}` : ''}${booking.notes ? `\nNotes: ${booking.notes}` : ''}`;
  await logAndDispatchNotification({
    channel: 'whatsapp',
    recipient: OWNER_PHONE,
    body: ownerWaBody,
    referenceNo: booking.reference_no
  });
}

export async function notifyBookingStatusChange(booking, newStatus, internalNote = '') {
  if (booking.customer_email) {
    const subject = `Update on Booking ${booking.reference_no} [Status: ${newStatus.toUpperCase()}] | Naresh Syndicate`;
    const body = `Dear ${booking.customer_name},

This is an update regarding your booking request ${booking.reference_no} for ${booking.machine_name}.

• Status: ${newStatus.toUpperCase()}
• Date of Update: ${new Date().toLocaleDateString()}
${internalNote ? `• Note from Management: ${internalNote}\n` : ''}

Next Steps:
${newStatus === 'Confirmed' || newStatus === 'Approved' 
  ? 'Your booking has been officially approved! Our dispatch and technical setup team will coordinate with you regarding machine preparation, inspection, and dispatch.' 
  : newStatus === 'Rejected' 
  ? 'We regret to inform you that we cannot fulfill this booking at this moment due to inventory or production constraints. Please contact our sales desk for alternative machinery models.' 
  : `Your booking status has been updated to ${newStatus}.`}

Contact Naresh & Naresh Syndicate:
Phone: ${OWNER_PHONE} | Email: ${OWNER_EMAIL}`;

    await logAndDispatchNotification({
      channel: 'email',
      recipient: booking.customer_email,
      subject,
      body,
      referenceNo: booking.reference_no
    });
  }

  if (booking.customer_phone) {
    const waBody = `Hello ${booking.customer_name}, your booking *${booking.reference_no}* for *${booking.machine_name}* is now *${newStatus.toUpperCase()}*. ${internalNote ? `Note: ${internalNote}` : ''} - Naresh & Naresh Syndicate, Tirupur.`;
    await logAndDispatchNotification({
      channel: 'whatsapp',
      recipient: booking.customer_phone,
      body: waBody,
      referenceNo: booking.reference_no
    });
  }
}

// Appointment Notifications
export async function notifyNewAppointment(appointment) {
  const ownerSubject = `[NEW SHOWROOM VISIT] ${appointment.reference_no} on ${appointment.visit_date} (${appointment.customer_name})`;
  const ownerBody = `New Showroom Visit Appointment Request!

Reference: ${appointment.reference_no}
Requested Date: ${appointment.visit_date}
Time Slot: ${appointment.time_slot}
Machine to Inspect: ${appointment.machine_name || 'General Showroom Visit'}
Customer Name: ${appointment.customer_name}
Company: ${appointment.company_name || 'N/A'}
Phone: ${appointment.customer_phone}
Email: ${appointment.customer_email || 'N/A'}
Notes: ${appointment.notes || 'None'}
Status: PENDING REVIEW

Please login to the Admin Dashboard to review and confirm or propose rescheduling.`;

  await logAndDispatchNotification({
    channel: 'email',
    recipient: OWNER_EMAIL,
    subject: ownerSubject,
    body: ownerBody,
    referenceNo: appointment.reference_no
  });

  if (appointment.customer_email) {
    const custSubject = `Showroom Visit Request Received: ${appointment.reference_no} | Naresh & Naresh Syndicate`;
    const custBody = `Dear ${appointment.customer_name},

We have received your appointment request to inspect machinery at our Tirupur showroom.

Visit Request Details:
• Appointment Reference: ${appointment.reference_no}
• Requested Date: ${appointment.visit_date}
• Time Slot: ${appointment.time_slot}
• Machine to Inspect: ${appointment.machine_name || 'General Machinery Inspection'}
• Current Status: PENDING REVIEW

Our showroom manager will verify engineer availability and send you an official confirmation shortly.

Location:
Naresh & Naresh Syndicate
Near Usha Theatre, Tirupur, Tamil Nadu, India
Phone: ${OWNER_PHONE}`;

    await logAndDispatchNotification({
      channel: 'email',
      recipient: appointment.customer_email,
      subject: custSubject,
      body: custBody,
      referenceNo: appointment.reference_no
    });
  }

  if (appointment.customer_phone) {
    const waBody = `Hello ${appointment.customer_name}, we received your showroom visit request for *${appointment.visit_date}* at *${appointment.time_slot}* (Ref: *${appointment.reference_no}*). Status: *Pending Review*. We will confirm your slot shortly. - Naresh Syndicate Tirupur`;
    await logAndDispatchNotification({
      channel: 'whatsapp',
      recipient: appointment.customer_phone,
      body: waBody,
      referenceNo: appointment.reference_no
    });
  }

  // Owner WhatsApp notification with appointment details
  const ownerWaBody = `*NEW SHOWROOM VISIT REQUEST*\nRef: *${appointment.reference_no}*\nDate: *${appointment.visit_date}* at *${appointment.time_slot}*\nMachine: *${appointment.machine_name || 'Showroom Visit'}*\nCustomer: *${appointment.customer_name}*\nPhone: *${appointment.customer_phone}*${appointment.company_name ? `\nCompany: ${appointment.company_name}` : ''}`;
  await logAndDispatchNotification({
    channel: 'whatsapp',
    recipient: OWNER_PHONE,
    body: ownerWaBody,
    referenceNo: appointment.reference_no
  });
}

// Enquiry Notifications
export async function notifyNewEnquiry(enquiry) {
  // 1. Owner Email Notification
  const ownerSubject = `[NEW ENQUIRY] ${enquiry.reference_no} - ${enquiry.name} (${enquiry.machine_name || 'General'})`;
  const ownerBody = `New Customer Machinery Enquiry Received!

Reference: ${enquiry.reference_no}
Customer Name: ${enquiry.name}
Phone: ${enquiry.phone}
Email: ${enquiry.email || 'N/A'}
Machine / Interest: ${enquiry.machine_name || 'General Inquiry'}
Message / Requirements: ${enquiry.message || 'None'}
Timestamp: ${enquiry.created_at || new Date().toISOString()}`;

  await logAndDispatchNotification({
    channel: 'email',
    recipient: OWNER_EMAIL,
    subject: ownerSubject,
    body: ownerBody,
    referenceNo: enquiry.reference_no
  });

  // 2. Owner WhatsApp Notification with full customer details
  const ownerWaBody = `*NEW CUSTOMER ENQUIRY - NARESH & NARESH SYNDICATE*\nRef: *${enquiry.reference_no}*\nCustomer: *${enquiry.name}*\nPhone: *${enquiry.phone}*${enquiry.email ? `\nEmail: ${enquiry.email}` : ''}\nMachine: *${enquiry.machine_name || 'General'}*${enquiry.message ? `\nMessage: ${enquiry.message}` : ''}`;
  await logAndDispatchNotification({
    channel: 'whatsapp',
    recipient: OWNER_PHONE,
    body: ownerWaBody,
    referenceNo: enquiry.reference_no
  });

  // 3. Customer WhatsApp Notification (acknowledgement)
  if (enquiry.phone) {
    const custWaBody = `Hello ${enquiry.name}, thank you for contacting Naresh & Naresh Syndicate, Tirupur (Ref: *${enquiry.reference_no}*). We have received your enquiry regarding *${enquiry.machine_name || 'garment machinery'}*. Our sales team will get back to you shortly.`;
    await logAndDispatchNotification({
      channel: 'whatsapp',
      recipient: enquiry.phone,
      body: custWaBody,
      referenceNo: enquiry.reference_no
    });
  }
}

export async function notifyAppointmentStatusChange(appointment, newStatus, note = '') {
  if (appointment.customer_email) {
    const subject = `Showroom Visit Update: ${appointment.reference_no} [${newStatus.toUpperCase()}] | Naresh Syndicate`;
    const body = `Dear ${appointment.customer_name},

Your showroom visit request (${appointment.reference_no}) has been updated.

• Status: ${newStatus.toUpperCase()}
• Scheduled Date: ${appointment.visit_date}
• Scheduled Time Slot: ${appointment.time_slot}
• Machine: ${appointment.machine_name || 'Showroom Machinery'}
${note ? `• Management Note: ${note}\n` : ''}

${newStatus === 'Approved' 
  ? 'We look forward to meeting you! Our technical specialists will have the machinery powered up and prepared for live testing and demonstration.' 
  : newStatus === 'Rescheduled' 
  ? 'Your appointment has been rescheduled. Please review the updated date and slot above. If this slot does not suit you, please call us to adjust.' 
  : newStatus === 'Rejected' 
  ? 'Unfortunately your requested visit slot could not be accommodated at this time. Please contact us to choose an alternative date.' 
  : `Your appointment is marked as ${newStatus}.`}

Showroom Address:
Naresh & Naresh Syndicate
Near Usha Theatre, Tirupur, Tamil Nadu, India
Contact: ${OWNER_PHONE}`;

    await logAndDispatchNotification({
      channel: 'email',
      recipient: appointment.customer_email,
      subject,
      body,
      referenceNo: appointment.reference_no
    });
  }

  if (appointment.customer_phone) {
    const waBody = `Hello ${appointment.customer_name}, your showroom visit (Ref: *${appointment.reference_no}*) is now *${newStatus.toUpperCase()}* for *${appointment.visit_date}* at *${appointment.time_slot}*. ${note ? `Note: ${note}` : ''} - Naresh Syndicate Tirupur`;
    await logAndDispatchNotification({
      channel: 'whatsapp',
      recipient: appointment.customer_phone,
      body: waBody,
      referenceNo: appointment.reference_no
    });
  }
}

// Retry a specific notification
export async function retryNotificationById(id) {
  const notif = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id);
  if (!notif) throw new Error('Notification not found');

  db.prepare('UPDATE notifications SET retry_count = retry_count + 1 WHERE id = ?').run(id);

  return await logAndDispatchNotification({
    channel: notif.channel,
    recipient: notif.recipient,
    subject: notif.subject,
    body: notif.body,
    referenceNo: notif.reference_no
  });
}
