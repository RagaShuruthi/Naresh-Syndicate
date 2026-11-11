import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import '../styles/cinematic-hero.css';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="clean-hero-revealed-container">
        <div className="hero-text-block clean-center">
          {/* 1. Tagline Pill */}
          <div className="hero-tagline">
            <span className="hero-tagline-dot" />
            <span>Industrial Garment Machinery • Established 1998</span>
          </div>

          {/* 2. Large Heading: NARESH SYNDICATES */}
          <h1 className="hero-heading clean-hero-heading">
            NARESH SYNDICATES
          </h1>

          {/* 3. Short Business Description */}
          <p className="hero-description clean-hero-description">
            Authorized industrial sewing machines, automated lockstitch systems, and genuine calibration spares for high-speed apparel manufacturers in Tirupur and worldwide.
          </p>

          {/* 4 & 5. Action Buttons Group */}
          <div className="hero-cta-group clean-hero-cta">
            <button 
              className="btn-hero-explore"
              onClick={onExploreClick}
              id="heroExploreBtn"
            >
              <span>Explore Machines</span>
              <ArrowRight size={17} />
            </button>

            <button 
              className="btn-hero-visit"
              onClick={onScheduleVisitClick}
              id="heroVisitBtn"
            >
              <Calendar size={17} color="#DC2626" />
              <span>Schedule a Visit</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
