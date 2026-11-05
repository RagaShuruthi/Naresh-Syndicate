import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare, CheckCircle, Navigation, ExternalLink } from 'lucide-react';
import { COMPANY_INFO, PRODUCTS } from '../data/products';
import Reveal from '../components/Reveal';

export default function EnquiryCta({ preselectedProduct }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    machineId: preselectedProduct?.id || 'general-inquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please provide your name and contact phone number.');
      return;
    }
    setSubmitted(true);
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
              <a 
                href={`https://wa.me/919942915099?text=${encodeURIComponent('Hello Naresh & Naresh Syndicate, I would like to enquire about your industrial garment machinery.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-white"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
              >
                <MessageSquare size={18} color="#16A34A" />
                <span>Chat Instantly on WhatsApp</span>
              </a>
            </div>
            </Reveal>

            {/* Right: Interactive Form */}
            <Reveal direction="right" delay={150} duration={700}>
              <div className="enquiry-card-inner">
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                  <CheckCircle size={56} color="#16A34A" style={{ margin: '0 auto 1rem auto' }} />
                  <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
                    Enquiry Received
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Thank you, <strong>{formData.name}</strong>. Our machinery specialist will review your request and get in touch with you at <strong>{formData.phone}</strong> shortly.
                  </p>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', phone: '', email: '', machineId: 'general-inquiry', message: '' });
                    }}
                  >
                    Send Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h3 style={{ fontSize: '1.35rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                    Fast Quotation Form
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Fill out the form below and we will respond with pricing, brochures, and lead times.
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
                    style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem' }}
                    id="submitEnquiryBtn"
                  >
                    <Send size={16} />
                    <span>Submit Machinery Enquiry</span>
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
