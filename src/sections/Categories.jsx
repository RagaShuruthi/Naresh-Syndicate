import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/products';
import Reveal from '../components/Reveal';

export default function Categories({ onSelectCategory }) {
  return (
    <section className="section section-light" id="categories">
      <div className="container">
        <Reveal direction="up" duration={600}>
          <div className="section-header">
            <span className="section-badge">Core Machinery Divisions</span>
            <h2 className="section-title">Built for High-Yield Garment Production</h2>
            <p className="section-subtitle">
              Explore our specialized categories engineered to optimize garment stitching lines, edge finishing, and factory floor operations.
            </p>
          </div>
        </Reveal>

        <div className="category-grid">
          {PRODUCT_CATEGORIES.map((cat, idx) => (
            <Reveal key={cat.id} direction="up" delay={idx * 120} duration={650}>
              <div className="category-card">
                <div className="category-image-wrap">
                  <img 
                    src={cat.image} 
                    alt={cat.name} 
                    className="category-img"
                    onError={(e) => {
                      e.target.src = '/assets/products/singer-machine.jpg';
                    }}
                  />
                  <span className="category-badge">{cat.itemCount}</span>
                </div>

                <div className="category-body">
                  <h3 className="category-title">{cat.name}</h3>
                  <p className="category-desc">{cat.description}</p>
                  <button 
                    className="category-link"
                    onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                  >
                    <span>View Equipment Range</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
