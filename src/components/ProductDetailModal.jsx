import React from 'react';
import { X, Check, Phone, MessageSquare, ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';

export default function ProductDetailModal({ product, onClose, onEnquire }) {
  if (!product) return null;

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
            color: 'var(--primary-navy)'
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

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  if (onEnquire) onEnquire(product);
                }}
              >
                <span>Request Price Quotation</span>
                <ArrowRight size={16} />
              </button>

              <a 
                href={`https://wa.me/919942915099?text=${encodeURIComponent(`Hello Naresh Syndicate, I would like to get specifications and pricing for the ${product.name}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <MessageSquare size={16} color="#16A34A" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
