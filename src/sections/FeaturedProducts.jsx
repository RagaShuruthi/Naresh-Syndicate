import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { PRODUCTS, PRODUCT_CATEGORIES } from '../data/products';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';

export default function FeaturedProducts({ selectedCategory, onSelectCategory, onSelectProduct }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = PRODUCTS.filter((item) => {
    const matchesCategory = 
      !selectedCategory || 
      selectedCategory === 'all' || 
      item.category === selectedCategory;

    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="section" id="products">
      <div className="container">
        <Reveal direction="up" duration={600}>
          <div className="section-header">
            <span className="section-badge">Verified Catalog</span>
            <h2 className="section-title">Industrial Machinery & Equipment</h2>
            <p className="section-subtitle">
              Every machine is inspected, calibrated, and supported with original factory components and installation services.
            </p>
          </div>
        </Reveal>

        {/* Filter Controls & Search */}
        <Reveal direction="up" delay={100} duration={600}>
          <div style={{ maxWidth: '800px', margin: '0 auto 2.5rem auto' }}>
            {/* Search Bar */}
            <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
              <Search 
                size={18} 
                style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} 
              />
              <input 
                type="text"
                placeholder="Search by machine model (e.g., Overlock, Flatlock, Needle Detector)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-medium)',
                  fontSize: '0.925rem',
                  backgroundColor: 'var(--bg-light)'
                }}
              />
            </div>

            {/* Category Tabs */}
            <div className="filter-tabs-bar">
              <button 
                className={`filter-tab-btn ${!selectedCategory || selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => onSelectCategory && onSelectCategory('all')}
              >
                All Machines ({PRODUCTS.length})
              </button>
              {PRODUCT_CATEGORIES.map((cat) => {
                const count = PRODUCTS.filter(p => p.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    className={`filter-tab-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                  >
                    {cat.name} {count > 0 && `(${count})`}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Product Cards Grid with staggered scroll animations */}
        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((prod, idx) => (
              <Reveal key={prod.id} direction="up" delay={(idx % 4) * 90} duration={600}>
                <ProductCard 
                  product={prod} 
                  onSelectProduct={onSelectProduct}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No machines matching your query.</p>
            <button 
              className="btn btn-secondary" 
              onClick={() => { setSearchQuery(''); onSelectCategory && onSelectCategory('all'); }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
