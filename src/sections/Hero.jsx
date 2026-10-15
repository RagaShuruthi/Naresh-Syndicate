import React, { useState } from 'react';
import { ArrowRight, PhoneCall, ShieldCheck, Cpu, Cog } from 'lucide-react';
import { HERO_SLIDES, COMPANY_INFO } from '../data/products';

export default function Hero({ onExploreClick, onContactClick }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const slide = HERO_SLIDES[currentSlideIndex];

  return (
    <section className="hero-wrapper" id="home">
      <div className="hero-bg-overlay"></div>

      <div className="container hero-grid">
        {/* Left Column: Headlines & Call to Actions */}
        <div className="hero-content">
          <div className="hero-badge">
            <Cog size={15} />
            <span>{slide.tagline}</span>
          </div>

          <h1 className="hero-title">{slide.title}</h1>
          <p className="hero-description">{slide.description}</p>

          <div className="hero-cta-group">
            <button 
              className="btn btn-primary"
              onClick={onExploreClick}
              id="heroExploreBtn"
            >
              <span>{slide.primaryCta}</span>
              <ArrowRight size={16} />
            </button>

            <button 
              className="btn btn-outline-white"
              onClick={onContactClick}
              id="heroContactBtn"
            >
              <PhoneCall size={16} />
              <span>Contact Sales</span>
            </button>
          </div>

          <div className="hero-stats-row">
            <div className="hero-stat-item">
              <span className="hero-stat-number">{COMPANY_INFO.experienceYears}</span>
              <span className="hero-stat-label">Years of Industry Trust</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">14+</span>
              <span className="hero-stat-label">Specialized Machine Models</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">100%</span>
              <span className="hero-stat-label">Authentic Spares & Service</span>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Visual Card with Verified Slide Photos */}
        <div className="hero-media">
          <div className="hero-image-card">
            <img 
              src={slide.image} 
              alt={slide.title}
              className="hero-main-img" 
              onError={(e) => {
                e.target.src = '/assets/hero/slide-1.jpg';
              }}
            />
          </div>

          {/* Slide Dots Navigator */}
          <div className="hero-slide-nav">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                className={`hero-slide-dot ${idx === currentSlideIndex ? 'active' : ''}`}
                onClick={() => setCurrentSlideIndex(idx)}
                aria-label={`View slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
