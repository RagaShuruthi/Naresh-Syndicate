import React, { useState, useEffect } from 'react';
import { ArrowRight, PhoneCall, Cog, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES, COMPANY_INFO } from '../data/products';

export default function Hero({ onExploreClick, onContactClick }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slide = HERO_SLIDES[currentSlideIndex];

  // Auto-play timer (5 seconds) with pause on hover
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlideIndex((prevIndex) => (prevIndex + 1) % HERO_SLIDES.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleNext = () => {
    setCurrentSlideIndex((prevIndex) => (prevIndex + 1) % HERO_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prevIndex) => (prevIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <section 
      className="hero-wrapper" 
      id="home"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-bg-overlay"></div>

      <div className="container hero-grid">
        {/* Left Column: Headlines & Call to Actions with Keyed Fade In */}
        <div className="hero-content animate-fade-in-up" key={`text-${slide.id}`}>
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            <Cog size={15} className="hero-badge-icon" />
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
              <span className="hero-stat-label">Years Industry Trust</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">14+</span>
              <span className="hero-stat-label">Machine Models</span>
            </div>
            <div className="hero-stat-item">
              <span className="hero-stat-number">100%</span>
              <span className="hero-stat-label">Authentic Spares</span>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Visual Card with Verified Slide Photos & Arrow Nav */}
        <div className="hero-media">
          <div className="hero-image-card" key={`img-${slide.id}`}>
            <img 
              src={slide.image} 
              alt={slide.title}
              className="hero-main-img animate-scale-in" 
              onError={(e) => {
                e.target.src = '/assets/hero/slide-1.jpg';
              }}
            />

            {/* Slide Navigation Arrows */}
            <button 
              className="hero-arrow-btn hero-arrow-prev"
              onClick={handlePrev}
              aria-label="Previous Slide"
              title="Previous Slide"
            >
              <ChevronLeft size={22} />
            </button>

            <button 
              className="hero-arrow-btn hero-arrow-next"
              onClick={handleNext}
              aria-label="Next Slide"
              title="Next Slide"
            >
              <ChevronRight size={22} />
            </button>

            <div className="hero-slide-counter">
              {currentSlideIndex + 1} / {HERO_SLIDES.length}
            </div>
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
