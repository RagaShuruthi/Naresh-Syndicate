import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

export default function ProductCard({ product, onSelectProduct }) {
  return (
    <div className="product-card">
      <div className="product-image-container">
        <img 
          src={product.image} 
          alt={product.name} 
          className="product-img"
          loading="lazy"
          onError={(e) => {
            e.target.src = '/assets/products/singer-machine.jpg';
          }}
        />
        <span className="product-category-tag">{product.categoryName || 'Industrial'}</span>
      </div>

      <div className="product-card-body">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        {product.specs && (
          <div className="product-spec-list">
            {product.specs.slice(0, 3).map((spec, idx) => (
              <span key={idx} className="product-spec-pill">
                ✓ {spec}
              </span>
            ))}
          </div>
        )}

        <div className="product-card-footer">
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem 1rem', fontSize: '0.825rem' }}
            onClick={() => onSelectProduct && onSelectProduct(product)}
          >
            <span>Quick Specs</span>
          </button>

          <button 
            className="btn btn-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.825rem' }}
            onClick={() => onSelectProduct && onSelectProduct(product)}
          >
            <span>Enquire</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
