import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare, CheckCircle, Navigation, ExternalLink, ArrowRight } from 'lucide-react';
import { COMPANY_INFO, PRODUCTS } from '../data/products';
import Reveal from '../components/Reveal';
import { api } from '../services/api';
import { buildEnquiryWhatsAppUrl, openWhatsApp, DEALER_WHATSAPP_NUMBER } from '../utils/whatsapp';

export default function EnquiryCta({ preselectedProduct }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    machineId: preselectedProduct?.id || 'general-inquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastSubmittedData, setLastSubmittedData] = useState(null);
  const [generatedRef, setGeneratedRef] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');

  const getSelectedMachineName = () => {
    if (formData.machineId === 'general-inquiry') return 'General Machinery & Spare Parts Enquiry';
    const found = PRODUCTS.find(p => p.id === formData.machineId);
    return found ? `${found.name} (${found.categoryName})` : 'Industrial Machinery';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('Please provide your name and contact phone / WhatsApp number.');
      return;
    }

    setLoading(true);

    const machineName = getSelectedMachineName();

    try {
      // 1. Submit to server to record in database & notifications
      const res = await api.submitEnquiry({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        machineId: formData.machineId,
        machineName: machineName,
        message: formData.message.trim() || undefined
      });

      const refNo = res.referenceNo || `ENQ-${Date.now().toString().slice(-6)}`;
      setGeneratedRef(refNo);

      // 2. Build direct WhatsApp URL containing full customer details
      const waUrl = res.whatsappUrl || buildEnquiryWhatsAppUrl({
        referenceNo: refNo,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        machineName: machineName,
        message: formData.message.trim()
      });

      setWhatsappLink(waUrl);
      setLastSubmittedData({ ...formData, machineName });
      setSubmitted(true);

      // 3. Immediately launch WhatsApp so customer details are dispatched to the dealer
      openWhatsApp(waUrl);
    } catch (err) {
      // If server error, fallback directly to WhatsApp with details
      console.warn('Backend enquiry error, falling back to direct WhatsApp dispatch:', err);
      const fallbackWaUrl = buildEnquiryWhatsAppUrl({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        machineName: machineName,
        message: formData.message.trim()
      });
      setWhatsappLink(fallbackWaUrl);
      setLastSubmittedData({ ...formData, machineName });
      setSubmitted(true);
      openWhatsApp(fallbackWaUrl);
    } finally {
      setLoading(false);
    }
  };

  // Quick WhatsApp button handler on the left
  const handleDirectWhatsAppClick = (e) => {
    e.preventDefault();
    const machineName = getSelectedMachineName();
    const url = buildEnquiryWhatsAppUrl({
      name: formData.name.trim() || 'Website Visitor',
      phone: formData.phone.trim() || 'Pending',
      email: formData.email.trim() || undefined,
      machineName: machineName,
      message: formData.message.trim() || 'Hello Naresh Syndicate, I would like to enquire about your industrial garment machinery.'
    });
    openWhatsApp(url);
  };

  return (
    <section className="section" id="contact" style={{ paddingTop: '2rem' }}>
      <div className="container">
        <div className="enquiry-cta-section">
          <div className="container enquiry-cta-grid">
            {/* Left Info */}
            <Reveal direction="left" duration={700}>
              <div>
                <span style={{ 
                  display: 'inline-block', 
                  padding: '0.3rem 0.75rem', 
                  backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                  color: '#93C5FD', 
                  fontSize: '0.8rem', 
                  fontWeight: 700, 
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '1rem',
                  textTransform: 'uppercase'
                }}>
                  Commercial Enquiries & Quotations
                </span>

                <h2 style={{ fontSize: '2.5rem', color: '#FFFFFF', marginBottom: '1.25rem', lineHeight: '1.2' }}>
                  Request Pricing & Technical Specifications
                </h2>

                <p style={{ color: '#CBD5E1', fontSize: '1.05rem', marginBottom: '2rem', lineHeight: '1.6' }}>
                  Looking to upgrade your garment manufacturing lines or need replacement parts? Reach out directly to our sales and technical team in Tirupur.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Phone size={20} color="#93C5FD" />
                    </div>
                    <div>
                      <p style={{ color: '#94A3B8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Direct Phone Support</p>
                      <a href={`tel:${COMPANY_INFO.phone}`} style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1.1rem' }}>
                        {COMPANY_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Mail size={20} color="#93C5FD" />
                    </div>
                    <div>
                      <p style={{ color: '#94A3B8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Email Quotation Desk</p>
                      <a href={`mailto:${COMPANY_INFO.email}`} style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1.05rem' }}>
                        {COMPANY_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <MapPin size={20} color="#93C5FD" />
                      </div>
                      <div>
                        <p style={{ color: '#94A3B8', fontSize: '0.8rem', textTransform: 'uppercase' }}>Showroom & Warehouse</p>
                        <p style={{ color: '#FFFFFF', fontWeight: 600 }}>{COMPANY_INFO.address}</p>
                      </div>
                    </div>

                    <a 
                      href="https://www.google.com/maps/search/?api=1&query=Naresh+%26+Naresh+Syndicate+Near+Usha+Theatre+Tirupur"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-white"
                      style={{ padding: '0.45rem 0.95rem', fontSize: '0.825rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderRadius: 'var(--radius-sm)' }}
                      id="getDirectionsBtn"
                      title="Open showroom location in Google Maps"
                    >
                      <Navigation size={14} />
                      <span>Get Directions</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>

                {/* WhatsApp Quick Chat */}
                <button 
                  type="button"
                  onClick={handleDirectWhatsAppClick}
                  className="btn btn-white"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  <MessageSquare size={18} color="#16A34A" />
                  <span>Chat Instantly on WhatsApp</span>
                </button>
              </div>
            </Reveal>

            {/* Right: Interactive Form */}
            <Reveal direction="right" delay={150} duration={700}>
              <div className="enquiry-card-inner">
                {submitted ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                    <CheckCircle size={56} color="#16A34A" style={{ margin: '0 auto 1rem auto' }} />
                    <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
                      Enquiry Dispatched!
                    </h3>
                    
                    {generatedRef && (
                      <div style={{
                        display: 'inline-block',
                        backgroundColor: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        color: '#1E40AF',
                        padding: '0.35rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        marginBottom: '1rem'
                      }}>
                        Ref: {generatedRef}
                      </div>
                    )}

                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                      Thank you, <strong>{lastSubmittedData?.name}</strong>. Your enquiry details have been forwarded to our WhatsApp sales desk. We will connect with you at <strong>{lastSubmittedData?.phone}</strong> immediately.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '320px', margin: '0 auto 1.5rem auto' }}>
                      <a 
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ backgroundColor: '#16A34A', borderColor: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem 1rem' }}
                      >
                        <MessageSquare size={18} />
                        <span>Send / Reopen on WhatsApp</span>
                      </a>

                      <button 
                        className="btn btn-secondary"
                        onClick={() => {
                          setSubmitted(false);
                          setFormData({ name: '', phone: '', email: '', machineId: 'general-inquiry', message: '' });
                        }}
                      >
                        Submit Another Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <h3 style={{ fontSize: '1.35rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                      Fast Quotation & WhatsApp Enquiry
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                      Fill out your details below and your enquiry will be delivered directly to our WhatsApp support team.
                    </p>

                    <div className="contact-quick-field">
                      <label htmlFor="clientName">Your Full Name / Company Name *</label>
                      <input 
                        type="text" 
                        id="clientName"
                        required
                        placeholder="e.g., Rajesh Kumar (Tirupur Apparel Exports)"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>

                    <div className="contact-quick-field">
                      <label htmlFor="clientPhone">Mobile / WhatsApp Number *</label>
                      <input 
                        type="tel" 
                        id="clientPhone"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>

                    <div className="contact-quick-field">
                      <label htmlFor="clientEmail">Email Address (Optional)</label>
                      <input 
                        type="email" 
                        id="clientEmail"
                        placeholder="name@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    <div className="contact-quick-field">
                      <label htmlFor="clientMachine">Machinery of Interest</label>
                      <select 
                        id="clientMachine"
                        value={formData.machineId}
                        onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
                      >
                        <option value="general-inquiry">General Machinery & Spare Parts Enquiry</option>
                        {PRODUCTS.map(p => (
                          <option key={p.id} value={p.id}>{p.name} ({p.categoryName})</option>
                        ))}
                      </select>
                    </div>

                    <div className="contact-quick-field">
                      <label htmlFor="clientMessage">Requirements / Quantity</label>
                      <textarea 
                        id="clientMessage"
                        rows={3}
                        placeholder="Specify your production requirements, unit quantity, or power requirements..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                      id="submitEnquiryBtn"
                      disabled={loading}
                    >
                      <MessageSquare size={18} />
                      <span>{loading ? 'Submitting & Opening WhatsApp...' : 'Submit Enquiry & Chat on WhatsApp'}</span>
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
