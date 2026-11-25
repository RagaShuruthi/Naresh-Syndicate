import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Copy, Clock, AlertCircle, ShieldCheck, ArrowRight, Package, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { buildBookingWhatsAppUrl, openWhatsApp } from '../utils/whatsapp';

export default function BookingModal({ machine, isOpen, onClose, onTrackRef }) {
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    companyName: '',
    quantity: 1,
    preferredDate: '',
    notes: '',
    agreement: true
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBookingResult(null);
      setError('');
      setFormData(prev => ({
        ...prev,
        quantity: 1,
        preferredDate: '',
        notes: '',
        agreement: true
      }));
    }
  }, [isOpen, machine]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.customerName.trim()) {
      setError('Please provide your name or business contact.');
      return;
    }

    if (!formData.customerPhone.trim()) {
      setError('Please provide a valid contact phone number.');
      return;
    }

    if (!machine || !machine.id) {
      setError('No machine selected. Please select a machine from the catalogue.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.submitBooking({
        machineId: machine.id,
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
        customerEmail: formData.customerEmail.trim() || undefined,
        companyName: formData.companyName.trim() || undefined,
        quantity: parseInt(formData.quantity, 10) || 1,
        preferredDate: formData.preferredDate || undefined,
        notes: formData.notes.trim() || undefined,
        agreement: formData.agreement
      });

      if (res.success) {
        setBookingResult(res);

        // Build WhatsApp URL with complete customer details
        const waUrl = res.whatsappUrl || buildBookingWhatsAppUrl({
          referenceNo: res.referenceNo,
          machineName: machine.name,
          modelNo: machine.model_no || machine.id,
          quantity: parseInt(formData.quantity, 10) || 1,
          customerName: formData.customerName.trim(),
          customerPhone: formData.customerPhone.trim(),
          customerEmail: formData.customerEmail.trim(),
          companyName: formData.companyName.trim(),
          preferredDate: formData.preferredDate,
          notes: formData.notes.trim()
        });

        setWhatsappUrl(waUrl);

        // Automatically launch WhatsApp with customer details
        openWhatsApp(waUrl);
      } else {
        setError(res.message || 'Failed to submit booking request.');
      }
    } catch (err) {
      setError(err.message || 'Server error while submitting booking.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (bookingResult?.referenceNo) {
      navigator.clipboard.writeText(bookingResult.referenceNo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

        {bookingResult ? (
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
              Booking Request Registered
            </span>

            <h3 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              Reference Generated
            </h3>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              Your reservation enquiry for <strong>{machine?.name}</strong> has been logged in our system under status: <span className="status-badge status-pending">Pending Review</span>.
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
                  Booking Reference Number
                </span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-navy)', letterSpacing: '0.05em' }}>
                  {bookingResult.referenceNo}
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

            {/* WhatsApp Direct Action Button */}
            {whatsappUrl && (
              <div style={{ marginBottom: '1.5rem' }}>
                <a 
                  href={whatsappUrl}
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
                    padding: '0.8rem 1.25rem',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    width: '100%',
                    textDecoration: 'none'
                  }}
                >
                  <MessageSquare size={18} />
                  <span>Send / Reopen Order on WhatsApp (+91 99429 15099)</span>
                </a>
                <span style={{ fontSize: '0.75rem', color: '#16A34A', display: 'block', marginTop: '0.35rem', fontWeight: 600 }}>
                  ✓ WhatsApp chat prepared with your complete customer & machine details
                </span>
              </div>
            )}

            <div style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 'var(--radius-sm)',
              padding: '1rem',
              textAlign: 'left',
              marginBottom: '1.75rem',
              fontSize: '0.875rem',
              color: '#1E40AF',
              lineHeight: 1.5
            }}>
              <strong>What Happens Next?</strong>
              <ul style={{ paddingLeft: '1.25rem', marginTop: '0.4rem', marginBottom: 0 }}>
                <li>Our Tirupur machinery desk will verify inventory availability & technical lead time.</li>
                <li>An official manager will approve the request and contact you at <strong>{formData.customerPhone}</strong>.</li>
                <li>No online payment is collected; formal commercial invoices are issued directly upon contract confirmation.</li>
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  if (onTrackRef) onTrackRef(bookingResult.referenceNo);
                }}
              >
                <span>Track Booking Status</span>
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
              <span className="section-badge" style={{ marginBottom: '0.5rem' }}>Order / Booking Enquiry</span>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                Book This Machine / Add to Cart
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Submit your machinery reservation request. Your details will be sent directly to our WhatsApp support desk for instant quotation and order confirmation.
              </p>
            </div>

            {/* Selected Machine Summary Card */}
            {machine && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                backgroundColor: 'var(--bg-light)',
                border: '1px solid var(--border-medium)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.85rem 1rem',
                marginBottom: '1.25rem'
              }}>
                <img 
                  src={machine.image || machine.primary_image || '/assets/products/singer-machine.jpg'} 
                  alt={machine.name} 
                  style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}
                  onError={(e) => { e.target.src = '/assets/products/singer-machine.jpg'; }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary-navy)', fontSize: '1rem' }}>
                    {machine.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Model: {machine.model_no || machine.id} | {machine.category_name || machine.category}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <span className={`status-badge status-${(machine.availability || 'available').toLowerCase()}`}>
                      {machine.availability || 'Available'}
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-gold)' }}>
                      {machine.price_display || (machine.price ? `₹${machine.price.toLocaleString('en-IN')}` : 'Quotation on Request')}
                    </span>
                  </div>
                </div>
              </div>
            )}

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
                  <label htmlFor="bName">Your Full Name *</label>
                  <input 
                    type="text" 
                    id="bName"
                    required
                    placeholder="e.g. S. Ramanathan"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="bPhone">Phone / WhatsApp Number *</label>
                  <input 
                    type="tel" 
                    id="bPhone"
                    required
                    placeholder="+91 98421 23456"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="contact-quick-field">
                  <label htmlFor="bEmail">Email Address (Optional)</label>
                  <input 
                    type="email" 
                    id="bEmail"
                    placeholder="ramanathan@textiles.com"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="bCompany">Company / Factory Name</label>
                  <input 
                    type="text" 
                    id="bCompany"
                    placeholder="e.g. Tirupur Knitwear Pvt Ltd"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="contact-quick-field">
                  <label htmlFor="bQty">Required Units Quantity</label>
                  <input 
                    type="number" 
                    id="bQty"
                    min="1"
                    max="100"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field">
                  <label htmlFor="bDate">Preferred Delivery / Setup Date</label>
                  <input 
                    type="date" 
                    id="bDate"
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="contact-quick-field">
                <label htmlFor="bNotes">Additional Requirements / Factory Specifications</label>
                <textarea 
                  id="bNotes"
                  rows={2}
                  placeholder="Mention stitch types, motor voltage (Single Phase / 3 Phase), or technician training needs..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', margin: '0.75rem 0 1.25rem 0' }}>
                <input 
                  type="checkbox" 
                  id="bAgreement" 
                  required
                  checked={formData.agreement}
                  onChange={(e) => setFormData({ ...formData, agreement: e.target.checked })}
                  style={{ marginTop: '0.2rem' }}
                />
                <label htmlFor="bAgreement" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  I understand this booking submits a commercial purchase request to Naresh & Naresh Syndicate and does not constitute an instant online payment or binding credit charge.
                </label>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                disabled={loading}
              >
                {loading ? (
                  <span>Registering & Opening WhatsApp...</span>
                ) : (
                  <>
                    <MessageSquare size={17} />
                    <span>Confirm Booking & Send to WhatsApp</span>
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
