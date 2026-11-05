import React from 'react';
import { Search, Calendar, FileText, Truck, ArrowRight, CheckCircle2 } from 'lucide-react';
import Reveal from '../components/Reveal';

export default function ProcessSection({ onExploreClick, onVisitClick }) {
  const steps = [
    {
      num: '01',
      icon: Search,
      title: 'Browse Live Catalogue',
      desc: 'Explore real, certified machinery specifications, models, and real-time inventory availability updated directly from our warehouse.'
    },
    {
      num: '02',
      icon: Calendar,
      title: 'Book or Request Visit',
      desc: 'Reserve a machine unit or choose a convenient time slot to test run stitches hands-on at our Tirupur showroom.'
    },
    {
      num: '03',
      icon: FileText,
      title: 'Technical Review & Quotation',
      desc: 'Our senior technicians verify your fabric requirements, provide official quotes, and issue unique tracking reference codes.'
    },
    {
      num: '04',
      icon: Truck,
      title: 'Dispatch & Factory Setup',
      desc: 'Secured packing, fast delivery across garment manufacturing clusters, and certified on-site technician calibration.'
    }
  ];

  return (
    <section className="section section-light" id="process" style={{ borderTop: '1px solid var(--border-light)' }}>
      <div className="container">
        <Reveal direction="up" duration={600}>
          <div className="section-header">
            <span className="section-badge">How It Works</span>
            <h2 className="section-title">Transparent Machine Procurement & Showroom Trials</h2>
            <p className="section-subtitle">
              Engineered for apparel exporters, buying houses, and garment manufacturing units who demand verified machine reliability and zero factory downtime.
            </p>
          </div>
        </Reveal>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.75rem',
          marginTop: '2.5rem',
          marginBottom: '2.5rem'
        }}>
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.num} direction="up" delay={idx * 100} duration={650}>
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid var(--border-medium)',
                  borderRadius: 'var(--radius-md)',
                  padding: '2rem 1.5rem',
                  position: 'relative',
                  boxShadow: 'var(--shadow-sm)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.25rem'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(26, 43, 76, 0.06)',
                      color: 'var(--primary-navy)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} color="var(--primary-navy)" />
                    </div>

                    <span style={{
                      fontSize: '1.5rem',
                      fontWeight: 800,
                      color: 'var(--accent-gold)',
                      opacity: 0.9,
                      fontFamily: 'monospace'
                    }}>
                      {step.num}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '0.6rem' }}>
                    {step.title}
                  </h3>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0, flex: 1 }}>
                    {step.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Action Callout */}
        <Reveal direction="up" delay={200} duration={600}>
          <div style={{
            backgroundColor: 'var(--primary-navy)',
            color: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            padding: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}>
            <div>
              <h4 style={{ fontSize: '1.35rem', marginBottom: '0.4rem', color: '#FFFFFF' }}>
                Want to test run machines before booking?
              </h4>
              <p style={{ color: '#CBD5E1', fontSize: '0.925rem', margin: 0 }}>
                Bring your fabric samples to our Tirupur facility for trial stitches on computerized lockstitch and overlock units.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-primary"
                onClick={onVisitClick}
                id="processVisitBtn"
              >
                <span>Schedule a Showroom Visit</span>
                <Calendar size={16} />
              </button>

              <button 
                className="btn btn-outline-white"
                onClick={onExploreClick}
                id="processCatalogueBtn"
              >
                <span>Browse Machinery</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
