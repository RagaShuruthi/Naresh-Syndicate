import React from 'react';
import { BRAND_PARTNERS } from '../data/products';

export default function BrandShowcase() {
  return (
    <div className="brand-strip-wrapper">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Associated Manufacturers & Authorized Industrial Brands
          </p>
        </div>

        <div className="brand-logos-row">
          {BRAND_PARTNERS.map((brand) => (
            <div key={brand.id} className="brand-item">
              <img 
                src={brand.logo} 
                alt={`Partner Brand ${brand.id}`} 
                className="brand-logo-img"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
