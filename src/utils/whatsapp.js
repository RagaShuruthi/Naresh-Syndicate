// WhatsApp Integration Utilities for Naresh & Naresh Syndicate
import { COMPANY_INFO } from '../data/products';

export const DEALER_WHATSAPP_NUMBER = '918946011364';

/**
 * Clean phone number to digits only with country code
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return DEALER_WHATSAPP_NUMBER;
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Build WhatsApp URL for a new customer enquiry
 */
export function buildEnquiryWhatsAppUrl({
  referenceNo,
  name,
  phone,
  email,
  machineName,
  message
}) {
  const lines = [
    `*NEW MACHINERY ENQUIRY - NARESH & NARESH SYNDICATE*`,
    `--------------------------------------------`,
    referenceNo ? `*Ref No:* ${referenceNo}` : null,
    `*Customer Name:* ${name}`,
    `*Phone / WhatsApp:* ${phone}`,
    email ? `*Email:* ${email}` : null,
    `*Interested Machine:* ${machineName || 'General Machinery & Spare Parts'}`,
    message ? `*Customer Message:* ${message}` : null,
    `--------------------------------------------`,
    `_Sent via Naresh & Naresh Syndicate Website_`
  ].filter(Boolean);

  const text = lines.join('\n');
  return `https://wa.me/${DEALER_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Build WhatsApp URL for Machine Booking / Add to Cart
 */
export function buildBookingWhatsAppUrl({
  referenceNo,
  machineName,
  modelNo,
  quantity = 1,
  customerName,
  customerPhone,
  customerEmail,
  companyName,
  preferredDate,
  notes
}) {
  const lines = [
    `*NEW MACHINE ORDER / CART BOOKING*`,
    `--------------------------------------------`,
    referenceNo ? `*Booking Ref:* ${referenceNo}` : null,
    `*Machine:* ${machineName}${modelNo ? ` (Model: ${modelNo})` : ''}`,
    `*Quantity:* ${quantity} unit(s)`,
    ``,
    `*Customer Details:*`,
    `• *Name:* ${customerName}`,
    `• *Phone:* ${customerPhone}`,
    customerEmail ? `• *Email:* ${customerEmail}` : null,
    companyName ? `• *Company:* ${companyName}` : null,
    preferredDate ? `• *Preferred Delivery Date:* ${preferredDate}` : null,
    notes ? `• *Special Notes:* ${notes}` : null,
    `--------------------------------------------`,
    `_Sent via Naresh & Naresh Syndicate Website_`
  ].filter(Boolean);

  const text = lines.join('\n');
  return `https://wa.me/${DEALER_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Build WhatsApp URL for Showroom Visit
 */
export function buildVisitWhatsAppUrl({
  referenceNo,
  customerName,
  customerPhone,
  customerEmail,
  companyName,
  machineName,
  visitDate,
  timeSlot,
  notes
}) {
  const lines = [
    `*SHOWROOM VISIT APPOINTMENT*`,
    `--------------------------------------------`,
    referenceNo ? `*Appointment Ref:* ${referenceNo}` : null,
    `*Scheduled Date:* ${visitDate}`,
    `*Time Slot:* ${timeSlot}`,
    `*Machine to Inspect:* ${machineName || 'General Showroom Machinery'}`,
    ``,
    `*Visitor Details:*`,
    `• *Name:* ${customerName}`,
    `• *Phone:* ${customerPhone}`,
    customerEmail ? `• *Email:* ${customerEmail}` : null,
    companyName ? `• *Company:* ${companyName}` : null,
    notes ? `• *Notes:* ${notes}` : null,
    `--------------------------------------------`,
    `_Sent via Naresh & Naresh Syndicate Website_`
  ].filter(Boolean);

  const text = lines.join('\n');
  return `https://wa.me/${DEALER_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Build WhatsApp URL for Multi-Item Cart Enquiry
 */
export function buildCartEnquiryWhatsAppUrl({
  referenceNo,
  items = [],
  customerName,
  customerPhone,
  customerEmail,
  companyName,
  preferredDate,
  notes
}) {
  const itemLines = items.map((item, idx) =>
    `${idx + 1}. *${item.name}*${item.model_no ? ` (${item.model_no})` : ''} — Qty: *${item.quantity}*`
  );

  const lines = [
    `*NEW CART ENQUIRY - NARESH & NARESH SYNDICATE*`,
    `--------------------------------------------`,
    referenceNo ? `*Enquiry Ref:* ${referenceNo}` : null,
    `*Selected Machines (${items.length}):*`,
    ...itemLines,
    ``,
    `*Customer Details:*`,
    `• *Name:* ${customerName}`,
    `• *Phone / WhatsApp:* ${customerPhone}`,
    customerEmail ? `• *Email:* ${customerEmail}` : null,
    companyName ? `• *Company / Factory:* ${companyName}` : null,
    preferredDate ? `• *Preferred Date:* ${preferredDate}` : null,
    notes ? `• *Notes:* ${notes}` : null,
    `--------------------------------------------`,
    `_Sent via Naresh & Naresh Syndicate Website_`
  ].filter(Boolean);

  const text = lines.join('\n');
  return `https://wa.me/${DEALER_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Safely open WhatsApp in a new browser tab/window
 */
export function openWhatsApp(url) {
  if (typeof window !== 'undefined' && url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
