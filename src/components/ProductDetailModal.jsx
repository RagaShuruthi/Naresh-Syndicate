import React, { useState } from 'react';
import { X, Check, Phone, MessageSquare, ArrowRight, Send, CheckCircle } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import { api } from '../services/api';
import { buildEnquiryWhatsAppUrl, openWhatsApp } from '../utils/whatsapp';

export default function ProductDetailModal({ product, onClose, onEnquire }) {
  const [showWaForm, setShowWaForm] = useState(false);
  const [waData, setWaData] = useState({ name: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!product) return null;

  const handleWaSubmit = async (e) => {
    e.preventDefault();
    if (!waData.name.trim() || !waData.phone.trim()) {
      alert('Please enter your Name and WhatsApp Number.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.submitEnquiry({
        machineId: product.id,
        machineName: product.name,
        name: waData.name.trim(),
        phone: waData.phone.trim(),
        message: waData.message.trim() || `Inquiry regarding specifications and best price for ${product.name}.`
      });

      const refNo = res.referenceNo || `ENQ-${Date.now().toString().slice(-6)}`;
      const waUrl = res.whatsappUrl || buildEnquiryWhatsAppUrl({
        referenceNo: refNo,
        name: waData.name.trim(),
        phone: waData.phone.trim(),
        machineName: product.name,
        message: waData.message.trim()
      });

      setSubmitted(true);
      openWhatsApp(waUrl);
    } catch (err) {
      console.warn('Backend error, sending directly to WhatsApp:', err);
      const fallbackWaUrl = buildEnquiryWhatsAppUrl({
        name: waData.name.trim(),
        phone: waData.phone.trim(),
        machineName: product.name,
        message: waData.message.trim()
      });
      setSubmitted(true);
      openWhatsApp(fallbackWaUrl);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(10, 28, 46, 0.75)',
        backdropFilter: 'blur(4px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          maxWidth: '750px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: 'var(--shadow-xl)',
          position: 'relative',
          padding: '2rem'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            padding: '0.5rem',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--bg-light)',
            color: 'var(--primary-navy)',
            cursor: 'pointer',
            border: 'none'
          }}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          {/* Machine Photo */}
          <div style={{ backgroundColor: '#F8FAFC', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img 
              src={product.image} 
              alt={product.name} 
              style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain' }}
              onError={(e) => {
                e.target.src = '/assets/products/singer-machine.jpg';
              }}
            />
          </div>

          {/* Machine Details */}
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--secondary-blue)', backgroundColor: 'rgba(36, 87, 167, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              {product.categoryName}
            </span>

            <h2 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
              {product.name}
            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              {product.description}
            </p>

            <h4 style={{ fontSize: '0.9rem', color: 'var(--primary-navy)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Standard Factory Specifications:
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.75rem' }}>
              {product.specs?.map((spec, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <Check size={16} color="#16A34A" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>

            {/* Quick WhatsApp Details Form if toggled */}
            {showWaForm ? (
              <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', padding: '1.25rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                {submitted ? (
                  <div style={{ textAlign: 'center', color: '#16A34A' }}>
                    <CheckCircle size={32} style={{ margin: '0 auto 0.5rem auto' }} />
                    <div style={{ fontWeight: 700 }}>WhatsApp Chat Opened!</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Your enquiry details for {product.name} have been dispatched to our sales team.
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleWaSubmit}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#166534', marginBottom: '0.5rem' }}>
                      Enquire on WhatsApp with Your Details:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input 
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={waData.name}
                        onChange={(e) => setWaData({ ...waData, name: e.target.value })}
                        style={{ padding: '0.5rem', fontSize: '0.825rem', borderRadius: '4px', border: '1px solid #86EFAC' }}
                      />
                      <input 
                        type="tel"
                        required
                        placeholder="Phone / WhatsApp *"
                        value={waData.phone}
                        onChange={(e) => setWaData({ ...waData, phone: e.target.value })}
                        style={{ padding: '0.5rem', fontSize: '0.825rem', borderRadius: '4px', border: '1px solid #86EFAC' }}
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={loading}
                      style={{
                        width: '100%',
                        backgroundColor: '#16A34A',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '0.6rem',
                        borderRadius: '4px',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem'
                      }}
                    >
                      <MessageSquare size={16} />
                      <span>{loading ? 'Opening WhatsApp...' : 'Send Details to Dealer WhatsApp'}</span>
                    </button>
                  </form>
                )}
              </div>
            ) : null}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  if (onEnquire) onEnquire(product);
                }}
              >
                <span>Book Machine / Add to Cart</span>
                <ArrowRight size={16} />
              </button>

              <button 
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (showWaForm) {
                    // Direct click opens with default message if already toggled or clicked
                    const url = buildEnquiryWhatsAppUrl({
                      name: waData.name.trim() || 'Customer',
                      phone: waData.phone.trim() || 'Enquiry',
                      machineName: product.name,
                      message: `Hello Naresh Syndicate, I would like to get specifications and pricing for ${product.name}.`
                    });
                    openWhatsApp(url);
                  } else {
                    setShowWaForm(true);
                  }
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: '1px solid #16A34A', color: '#16A34A', backgroundColor: '#F0FDF4' }}
              >
                <MessageSquare size={16} color="#16A34A" />
                <span>WhatsApp Enquiry</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
