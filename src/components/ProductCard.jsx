import React from 'react';
import { ArrowRight, Calendar, Package, Eye, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, onBookMachine, onScheduleVisit, onQuickSpecs }) {
  const isAvailable = product.availability === 'Available';
  const isReserved = product.availability === 'Reserved';

  return (
    <div className="product-card" id={`machine-card-${product.slug || product.id}`}>
      <div className="product-image-container">
        <img 
          src={product.image || product.primary_image || '/assets/products/singer-machine.jpg'} 
          alt={product.name} 
          className="product-img"
          loading="lazy"
          onError={(e) => {
            e.target.src = '/assets/products/singer-machine.jpg';
          }}
        />
        
        {/* Category Tag */}
        <span className="product-category-tag">{product.category_name || product.categoryName || 'Garment Machinery'}</span>

        {/* Availability Badge */}
        <span 
          className={`status-badge status-${(product.availability || 'available').toLowerCase()}`}
          style={{
            position: 'absolute',
            top: '0.75rem',
            left: '0.75rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
          }}
        >
          {product.availability || 'Available'}
        </span>
      </div>

      <div className="product-card-body">
        {/* Model Number & Price */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'monospace', fontWeight: 600 }}>
            {product.model_no || product.id.toUpperCase()}
          </span>

          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
            {product.price_display || (product.price ? `₹${product.price.toLocaleString('en-IN')}` : 'Quotation on Request')}
          </span>
        </div>

        <h3 className="product-name" style={{ fontSize: '1.15rem' }}>
          <Link to={`/machines/${product.slug || product.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {product.name}
          </Link>
        </h3>

        <p className="product-desc" style={{ fontSize: '0.85rem', lineHeight: 1.5, marginBottom: '0.75rem' }}>
          {product.description}
        </p>

        {/* Key Features / Specs pills */}
        {product.specs && Array.isArray(product.specs) && product.specs.length > 0 && (
          <div className="product-spec-list" style={{ marginBottom: '1rem' }}>
            {product.specs.slice(0, 3).map((spec, idx) => (
              <span key={idx} className="product-spec-pill" style={{ fontSize: '0.75rem' }}>
                <Check size={11} style={{ marginRight: '3px' }} />
                {typeof spec === 'string' ? spec : spec.spec_value}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons: View Details, Book This Machine, Schedule Visit */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
            <Link 
              to={`/machines/${product.slug || product.id}`}
              className="btn btn-secondary" 
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem', justifyContent: 'center' }}
            >
              <Eye size={14} />
              <span>Details</span>
            </Link>

            <button 
              type="button"
              className="btn btn-outline-navy"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.8rem', justifyContent: 'center' }}
              onClick={() => onScheduleVisit && onScheduleVisit(product)}
              title="Book Showroom Inspection"
            >
              <Calendar size={14} />
              <span>Visit</span>
            </button>
          </div>

          <button 
            type="button"
            className="btn btn-primary"
            style={{ 
              width: '100%', 
              padding: '0.55rem 0.85rem', 
              fontSize: '0.825rem',
              justifyContent: 'center'
            }}
            disabled={product.availability === 'Unavailable'}
            onClick={() => onBookMachine && onBookMachine(product)}
          >
            <Package size={15} />
            <span>{product.availability === 'Unavailable' ? 'Currently Unavailable' : 'Book This Machine'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
