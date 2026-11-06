import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CinematicTailoringHero from '../components/CinematicTailoringHero';
import BrandShowcase from '../sections/BrandShowcase';
import Categories from '../sections/Categories';
import AboutSection from '../sections/AboutSection';
import ProcessSection from '../sections/ProcessSection';
import EnquiryCta from '../sections/EnquiryCta';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import BookingModal from '../components/BookingModal';
import ShowroomVisitModal from '../components/ShowroomVisitModal';
import Reveal from '../components/Reveal';
import { api } from '../services/api';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();

  const [featuredMachines, setFeaturedMachines] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(true);

  // Modals state
  const [selectedQuickSpecsProduct, setSelectedQuickSpecsProduct] = useState(null);
  const [selectedBookingMachine, setSelectedBookingMachine] = useState(null);
  const [selectedVisitMachine, setSelectedVisitMachine] = useState(null);
  const [preselectedEnquiryProduct, setPreselectedEnquiryProduct] = useState(null);

  useEffect(() => {
    // Load top featured machines dynamically from database
    api.getMachines({ limit: 8, sort: 'newest' })
      .then(res => {
        if (res.success && res.data) {
          setFeaturedMachines(res.data);
        }
      })
      .catch(err => {
        console.warn('Could not load featured machines from API:', err.message);
      })
      .finally(() => {
        setLoadingMachines(false);
      });
  }, []);

  const handleSelectCategory = (categoryId) => {
    navigate(`/catalogue?category=${categoryId}`);
  };

  const handleProductEnquire = (product) => {
    setSelectedQuickSpecsProduct(null);
    setSelectedBookingMachine(product);
  };

  return (
    <div>
      {/* 1. Cinematic Industrial Tailoring Machine Header Animation */}
      <CinematicTailoringHero 
        onExploreClick={() => navigate('/catalogue')} 
        onScheduleVisitClick={() => setSelectedVisitMachine({ id: 'general', name: 'General Showroom Tour' })}
      />

      {/* 2. Brand & Manufacturer Logos Strip */}
      <BrandShowcase />

      {/* 3. Company Introduction & Tirupur Manufacturing Advantages */}
      <AboutSection 
        onContactClick={() => {
          const el = document.getElementById('contact');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 4. 4 Core Machinery Divisions */}
      <Categories 
        onSelectCategory={handleSelectCategory} 
      />

      {/* 5. Dynamic Featured Machines from Database */}
      <section className="section" id="featured-products">
        <div className="container">
          <Reveal direction="up" duration={600}>
            <div className="section-header">
              <span className="section-badge">Live Machinery Stock</span>
              <h2 className="section-title">Featured Industrial Machinery</h2>
              <p className="section-subtitle">
                Calibrated garment sewing and finishing equipment ready for factory demonstration at our Tirupur facility.
              </p>
            </div>
          </Reveal>

          {loadingMachines ? (
            <div className="product-grid">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="product-card" style={{ height: '380px', backgroundColor: '#F1F5F9', animation: 'pulse 1.5s infinite' }} />
              ))}
            </div>
          ) : (
            <>
              <div className="product-grid">
                {featuredMachines.slice(0, 8).map((machine, idx) => (
                  <Reveal key={machine.id} direction="up" delay={(idx % 4) * 90} duration={600}>
                    <ProductCard 
                      product={machine}
                      onBookMachine={(m) => setSelectedBookingMachine(m)}
                      onScheduleVisit={(m) => setSelectedVisitMachine(m)}
                    />
                  </Reveal>
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/catalogue')}
                  style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
                >
                  <span>Explore Full Catalogue ({featuredMachines.length}+ Models)</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 6. Machine Booking & Showroom Visit Workflow Explainer */}
      <ProcessSection 
        onExploreClick={() => navigate('/catalogue')}
        onVisitClick={() => setSelectedVisitMachine({ id: 'general', name: 'General Showroom Tour' })}
      />

      {/* 7. Working Commercial Quotation & Contact Section */}
      <EnquiryCta 
        preselectedProduct={preselectedEnquiryProduct} 
      />

      {/* Modals */}
      <BookingModal 
        machine={selectedBookingMachine}
        isOpen={Boolean(selectedBookingMachine)}
        onClose={() => setSelectedBookingMachine(null)}
        onTrackRef={(ref) => navigate(`/track?ref=${ref}`)}
      />

      <ShowroomVisitModal 
        machine={selectedVisitMachine}
        machinesList={featuredMachines}
        isOpen={Boolean(selectedVisitMachine)}
        onClose={() => setSelectedVisitMachine(null)}
        onTrackRef={(ref) => navigate(`/track?ref=${ref}`)}
      />

      <ProductDetailModal 
        product={selectedQuickSpecsProduct} 
        onClose={() => setSelectedQuickSpecsProduct(null)}
        onEnquire={handleProductEnquire}
      />
    </div>
  );
}
