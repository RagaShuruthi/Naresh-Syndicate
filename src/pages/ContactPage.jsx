import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, Calendar, Navigation, ExternalLink, ShieldCheck, Wrench, Truck, MessageSquare } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import EnquiryCta from '../sections/EnquiryCta';
import ShowroomVisitModal from '../components/ShowroomVisitModal';
import Reveal from '../components/Reveal';
import { api } from '../services/api';

export default function ContactPage({ onOpenShowroomModal }) {
  const [machines, setMachines] = useState([]);
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);

  useEffect(() => {
    // Scroll to top on page mount
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Fetch machines list for the showroom booking modal
    api.getMachines({ limit: 12 })
      .then((res) => {
        if (res.success && res.data) {
          setMachines(res.data);
        }
      })
      .catch((err) => console.warn('Could not load machines for visit modal:', err));
  }, []);

  const handleOpenVisitModal = () => {
    if (onOpenShowroomModal) {
      onOpenShowroomModal();
    } else {
      setIsVisitModalOpen(true);
    }
  };

  return (
    <div className="contact-page-wrapper" style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* 1. Page Header & Hero Banner */}
      <section style={{ 
        backgroundColor: '#FFFFFF', 
        borderBottom: '1px solid #E2E8F0', 
        padding: '3.5rem 1.5rem 3rem',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '860px', margin: '0 auto' }}>
          <Reveal direction="down" duration={600}>
            <span className="section-badge" style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={14} color="#DC2626" />
              <span>Tirupur Hub • Official Machinery Showroom</span>
            </span>
          </Reveal>

          <Reveal direction="up" delay={100} duration={600}>
            <h1 style={{ 
              fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)', 
              fontWeight: 900, 
              color: '#0F172A', 
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              marginBottom: '1.25rem',
              fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              Contact Naresh & Naresh Syndicate
            </h1>
          </Reveal>

          <Reveal direction="up" delay={200} duration={600}>
            <p style={{ 
              fontSize: 'clamp(1rem, 1.3vw, 1.18rem)', 
              color: '#475569', 
              lineHeight: 1.7, 
              maxWidth: '720px', 
              margin: '0 auto 2rem' 
            }}>
              Connect directly with our apparel machinery engineers, request fast commercial quotations, or schedule an in-person stitching demonstration at our Tirupur showroom.
            </p>
          </Reveal>

          {/* Quick Action Badges */}
          <Reveal direction="up" delay={300} duration={600}>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
              <a 
                href={`tel:${COMPANY_INFO.phone}`}
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.4rem', fontSize: '0.9rem', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                id="contactCallBtn"
              >
                <Phone size={16} />
                <span>Call {COMPANY_INFO.phone}</span>
              </a>

              <button 
                className="btn btn-secondary"
                onClick={handleOpenVisitModal}
                style={{ padding: '0.75rem 1.4rem', fontSize: '0.9rem', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                id="contactBookVisitBtn"
              >
                <Calendar size={16} color="#DC2626" />
                <span>Schedule a Showroom Tour</span>
              </button>

              <a 
                href="https://www.google.com/maps/search/?api=1&query=Naresh+%26+Naresh+Syndicate+Near+Usha+Theatre+Tirupur"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ padding: '0.75rem 1.4rem', fontSize: '0.9rem', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#FFFFFF' }}
                id="contactDirectionsBtn"
              >
                <Navigation size={16} color="#0F172A" />
                <span>Get Directions ↗</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Commercial Quotation Form & Support Channels */}
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 1.5rem' }}>
        <EnquiryCta />
      </div>

      {/* 3. Showroom & Location Info Grid */}
      <section style={{ maxWidth: '1240px', margin: '3rem auto 0', padding: '0 1.5rem' }}>
        <Reveal direction="up" duration={600}>
          <div style={{ 
            backgroundColor: '#FFFFFF', 
            borderRadius: 'var(--radius-md, 16px)', 
            border: '1px solid #E2E8F0', 
            padding: '2.5rem', 
            boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.05)'
          }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
              gap: '2.5rem',
              alignItems: 'start'
            }}>
              {/* Col A: Location & Landmarks */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={22} color="#2563EB" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Tirupur Showroom & Warehouse
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Central Textile District</span>
                  </div>
                </div>

                <p style={{ color: '#475569', lineHeight: '1.65', marginBottom: '1.25rem', fontSize: '0.95rem' }}>
                  <strong>Address:</strong><br />
                  {COMPANY_INFO.address}
                </p>

                <p style={{ color: '#475569', lineHeight: '1.65', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  <strong>Key Landmarks:</strong><br />
                  • 2 minutes from Usha Theatre junction<br />
                  • 8 minutes from Tirupur Railway Station<br />
                  • Easy access for factory freight & pickup trucks
                </p>

                <a 
                  href="https://www.google.com/maps/search/?api=1&query=Naresh+%26+Naresh+Syndicate+Near+Usha+Theatre+Tirupur"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', padding: '0.65rem 1.25rem', borderRadius: '8px' }}
                >
                  <Navigation size={15} />
                  <span>Open in Google Maps</span>
                  <ExternalLink size={13} />
                </a>
              </div>

              {/* Col B: Hours & Direct Support */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={22} color="#DC2626" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Working Hours
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Commercial Desk & Floor</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.85rem', backgroundColor: '#F8FAFC', borderRadius: '6px', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: 600, color: '#334155' }}>Monday – Saturday:</span>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{COMPANY_INFO.workingHours}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.85rem', backgroundColor: '#F8FAFC', borderRadius: '6px', fontSize: '0.88rem' }}>
                    <span style={{ fontWeight: 600, color: '#334155' }}>Sunday:</span>
                    <span style={{ color: '#DC2626', fontWeight: 700 }}>Closed (Emergency Spares via WhatsApp)</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Phone size={17} color="#2563EB" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', display: 'block' }}>Sales Hotline</span>
                      <a href={`tel:${COMPANY_INFO.phone}`} style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.98rem' }}>
                        {COMPANY_INFO.phone}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Mail size={17} color="#2563EB" />
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748B', textTransform: 'uppercase', display: 'block' }}>Official Email</span>
                      <a href={`mailto:${COMPANY_INFO.email}`} style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.98rem' }}>
                        {COMPANY_INFO.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Col C: Why Partner with Naresh & Naresh Syndicate */}
              <div style={{ backgroundColor: '#F8FAFC', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', marginBottom: '1rem' }}>
                  Industrial Supply Assurance
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <Truck size={18} color="#16A34A" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>Same-Day Local Spares Dispatch</p>
                      <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>Instant courier and pickup for Tirupur knitwear manufacturers.</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <Wrench size={18} color="#2563EB" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>Trained Calibration Engineers</p>
                      <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>Experienced on-site mechanical setup & preventative maintenance.</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                    <ShieldCheck size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>100% Genuine Machinery & Parts</p>
                      <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>Authorized dealer of international lockstitch and finishing brands.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Showroom Visit Modal */}
      <ShowroomVisitModal 
        machine={{ id: 'general', name: 'General Showroom Machinery Tour' }}
        machinesList={machines}
        isOpen={isVisitModalOpen}
        onClose={() => setIsVisitModalOpen(false)}
      />
    </div>
  );
}
