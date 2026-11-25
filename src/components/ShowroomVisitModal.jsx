import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Copy, Calendar, Clock, AlertCircle, Upload, ArrowRight, MapPin, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { COMPANY_INFO } from '../data/products';
import { buildVisitWhatsAppUrl, openWhatsApp } from '../utils/whatsapp';

export default function ShowroomVisitModal({ machine, machinesList = [], isOpen, onClose, onTrackRef }) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    companyName: '',
    machineId: machine?.id || 'general',
    visitDate: '',
    timeSlot: '',
    notes: ''
  });

  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [slotLoading, setSlotLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotMessage, setSlotMessage] = useState('');
  const [error, setError] = useState('');
  const [appointmentResult, setAppointmentResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Default date to tomorrow if today is past 4 PM
  useEffect(() => {
    if (isOpen) {
      setAppointmentResult(null);
      setError('');
      setAttachment(null);

      const d = new Date();
      d.setDate(d.getDate() + 1); // default tomorrow
      const tomorrowStr = d.toISOString().split('T')[0];

      setFormData(prev => ({
        ...prev,
        machineId: machine?.id || 'general',
        visitDate: tomorrowStr,
        timeSlot: '',
        notes: ''
      }));

      fetchSlotsForDate(tomorrowStr);
    }
  }, [isOpen, machine]);

  const fetchSlotsForDate = async (dateStr) => {
    if (!dateStr) return;
    setSlotLoading(true);
    setSlotMessage('');
    try {
      const res = await api.getAvailableSlots(dateStr);
      if (res.isOpen && Array.isArray(res.slots)) {
        setAvailableSlots(res.slots);
        // Preselect first available slot if any
        const firstAvail = res.slots.find(s => s.available);
        if (firstAvail) {
          setFormData(prev => ({ ...prev, timeSlot: firstAvail.slot }));
        } else {
          setFormData(prev => ({ ...prev, timeSlot: '' }));
          setSlotMessage('All slots are fully booked for this date. Please choose another date.');
        }
      } else {
        setAvailableSlots([]);
        setFormData(prev => ({ ...prev, timeSlot: '' }));
        setSlotMessage(res.reason || 'Showroom is closed on this date.');
      }
    } catch (err) {
      setAvailableSlots([]);
      setSlotMessage('Unable to load available slots for this date.');
    } finally {
      setSlotLoading(false);
    }
  };

  const handleDateChange = (e) => {
    const newDate = e.target.value;
    setFormData(prev => ({ ...prev, visitDate: newDate, timeSlot: '' }));
    fetchSlotsForDate(newDate);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.customerName.trim()) {
      setError('Please provide your name.');
      return;
    }

    if (!formData.customerPhone.trim()) {
      setError('Please provide your contact phone number.');
      return;
    }

    if (!formData.visitDate) {
      setError('Please choose a showroom visit date.');
      return;
    }

    if (!formData.timeSlot) {
      setError('Please select an available time slot.');
      return;
    }

    setLoading(true);

    try {
      const formPayload = new FormData();
      formPayload.append('customerName', formData.customerName.trim());
      formPayload.append('customerPhone', formData.customerPhone.trim());
      if (formData.customerEmail) formPayload.append('customerEmail', formData.customerEmail.trim());
      if (formData.companyName) formPayload.append('companyName', formData.companyName.trim());
      formPayload.append('machineId', formData.machineId || 'general');
      formPayload.append('visitDate', formData.visitDate);
      formPayload.append('timeSlot', formData.timeSlot);
      if (formData.notes) formPayload.append('notes', formData.notes.trim());
      if (attachment) formPayload.append('attachment', attachment);

      const res = await api.submitAppointment(formPayload);
      if (res.success) {
        setAppointmentResult(res);

        // Build and launch WhatsApp message
        const selectedMachineName = machinesList.find(m => m.id === formData.machineId)?.name || machine?.name || 'General Showroom Machinery';
        const waUrl = res.whatsappUrl || buildVisitWhatsAppUrl({
          referenceNo: res.referenceNo,
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.trim(),
          customerEmail: formData.customerEmail.trim(),
          companyName: formData.companyName.trim(),
          machineName: selectedMachineName,
          visitDate: formData.visitDate,
          timeSlot: formData.timeSlot,
          notes: formData.notes.trim()
        });

        openWhatsApp(waUrl);
      } else {
        setError(res.message || 'Failed to submit visit request.');
      }
    } catch (err) {
      setError(err.message || 'Server error while booking showroom appointment.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (appointmentResult?.referenceNo) {
      navigator.clipboard.writeText(appointmentResult.referenceNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 9999 }}>
      <div 
        className="modal-container" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '640px', width: '92%' }}
      >
        <button 
          className="modal-close-btn" 
          onClick={onClose}
          aria-label="Close Modal"
        >
          <X size={20} />
        </button>

        {appointmentResult ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#DCFCE7',
              color: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem auto'
            }}>
              <CheckCircle size={36} />
            </div>

            <span className="section-badge" style={{ backgroundColor: '#FEF3C7', color: '#92400E' }}>
              Showroom Visit Requested
            </span>

            <h3 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              Appointment Reference Generated
            </h3>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Your visit request for <strong>{formData.visitDate}</strong> ({formData.timeSlot}) has been registered under status: <span className="status-badge status-pending">Pending Review</span>.
            </p>

            {/* Reference Badge with Copy */}
            <div style={{
              backgroundColor: 'var(--bg-light)',
              border: '2px dashed var(--accent-gold)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem'
            }}>
              <div style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  Appointment Reference Number
                </span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-navy)', letterSpacing: '0.05em' }}>
                  {appointmentResult.referenceNo}
                </div>
              </div>

              <button 
                type="button"
                className="btn btn-secondary"
                onClick={handleCopy}
                style={{ padding: '0.5rem 0.85rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Copy size={15} />
                <span>{copied ? 'Copied!' : 'Copy Ref'}</span>
              </button>
            </div>

            {/* Direct WhatsApp Confirmation Button */}
            {appointmentResult?.whatsappUrl && (
              <div style={{ marginBottom: '1.5rem' }}>
                <a 
                  href={appointmentResult.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{
                    backgroundColor: '#16A34A',
                    borderColor: '#16A34A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1rem',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    width: '100%',
                    textDecoration: 'none'
                  }}
                >
                  <MessageSquare size={17} />
                  <span>Send / Reopen on WhatsApp (+91 99429 15099)</span>
                </a>
              </div>
            )}

            <div style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '1rem',
              textAlign: 'left',
              marginBottom: '1.75rem',
              fontSize: '0.875rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--primary-navy)', fontWeight: 700 }}>
                <MapPin size={16} color="var(--accent-gold)" />
                <span>Showroom Location & Engineer Setup</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                {COMPANY_INFO.address}. Our factory technicians will prepare the requested machinery with fabric test swatches and live power demonstration upon engineer approval.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  if (onTrackRef) onTrackRef(appointmentResult.referenceNo);
                }}
              >
                <span>Track Visit Status</span>
                <ArrowRight size={16} />
              </button>

              <button 
                className="btn btn-secondary"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1.25rem' }}>
              <span className="section-badge" style={{ marginBottom: '0.5rem' }}>Hands-on Inspection</span>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                Schedule a Showroom Visit
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Test run industrial sewing and finishing machines in person at our Tirupur facility with technical specialists.
              </p>
            </div>

            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                backgroundColor: '#FEE2E2',
                color: '#B91C1C',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.25rem',
                fontSize: '0.875rem'
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="contact-quick-field">
                  <label htmlFor="aName">Full Name *</label>
                  <input 
                    type="text" 
                    id="aName"
                    required
                    placeholder="e.g. Anandha Kumar"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="aPhone">Contact Phone / WhatsApp *</label>
                  <input 
                    type="tel" 
                    id="aPhone"
                    required
                    placeholder="+91 99429 15099"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="contact-quick-field">
                  <label htmlFor="aEmail">Email Address (Optional)</label>
                  <input 
                    type="email" 
                    id="aEmail"
                    placeholder="anand@knitwear.com"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="aCompany">Apparel Factory / Company Name</label>
                  <input 
                    type="text" 
                    id="aCompany"
                    placeholder="e.g. Classic Polo Garments"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>
              </div>

              <div className="contact-quick-field">
                <label htmlFor="aMachine">Machinery To Inspect</label>
                <select 
                  id="aMachine"
                  value={formData.machineId}
                  onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
                >
                  <option value="general">General Machinery & Showroom Tour</option>
                  {machinesList && machinesList.length > 0 ? (
                    machinesList.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.model_no || m.id})</option>
                    ))
                  ) : machine ? (
                    <option value={machine.id}>{machine.name}</option>
                  ) : null}
                </select>
              </div>

              {/* Date & Time Slot Selection */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="contact-quick-field">
                  <label htmlFor="aDate">Preferred Date *</label>
                  <input 
                    type="date" 
                    id="aDate"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.visitDate}
                    onChange={handleDateChange}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="aSlot">
                    Time Slot * {slotLoading && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(Checking...)</span>}
                  </label>
                  {slotMessage ? (
                    <div style={{ fontSize: '0.8rem', color: '#B45309', padding: '0.6rem 0' }}>
                      {slotMessage}
                    </div>
                  ) : (
                    <select 
                      id="aSlot"
                      required
                      value={formData.timeSlot}
                      onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                    >
                      <option value="">Select an available slot...</option>
                      {availableSlots.map(s => (
                        <option key={s.slot} value={s.slot} disabled={!s.available}>
                          {s.slot} {s.available ? `(${s.remainingCapacity} slots left)` : '(Fully Booked)'}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Optional Attachment Upload */}
              <div className="contact-quick-field">
                <label htmlFor="aDoc">
                  Attach Tech Pack / Garment Fabric Specs (Optional)
                </label>
                <input 
                  type="file" 
                  id="aDoc"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setAttachment(e.target.files[0] || null)}
                  style={{ fontSize: '0.85rem' }}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Allowed: PDF, JPG, PNG (Max 10MB). Helps technicians calibrate stitch tension before you arrive.
                </span>
              </div>

              <div className="contact-quick-field">
                <label htmlFor="aNotes">Notes / Special Inquiries</label>
                <textarea 
                  id="aNotes"
                  rows={2}
                  placeholder="Mention number of engineers attending or specific garment sample fabrics..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
                disabled={loading || slotLoading}
              >
                {loading ? (
                  <span>Registering Appointment...</span>
                ) : (
                  <>
                    <Calendar size={17} />
                    <span>Confirm & Book Showroom Visit</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
