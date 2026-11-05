import React from 'react';
import { Wrench, Shield, CheckCircle2, MapPin } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import Reveal from '../components/Reveal';

export default function AboutSection({ onContactClick }) {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="about-grid">
          {/* Left Column: Authentic Company Profile */}
          <Reveal direction="left" duration={700}>
            <div>
              <span className="section-badge">About Naresh & Naresh Syndicate</span>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
                Powering Tirupur's Garment & Textile Manufacturing Hub
              </h2>
              <p style={{ marginBottom: '1rem', lineHeight: '1.7' }}>
                Based in the knitwear epicenter of Tirupur, <strong>Naresh & Naresh Syndicate</strong> is a dedicated supplier and service provider for premier industrial sewing machinery, commercial finishing units, and garment floor infrastructure.
              </p>
              <p style={{ marginBottom: '1.5rem', lineHeight: '1.7' }}>
                We equip apparel exporters, buying houses, and manufacturing units with dependable machinery from industry-leading manufacturers. Our mission is to boost garment assembly throughput while drastically minimizing production downtime.
              </p>

              <div className="about-features-list">
                <Reveal direction="up" delay={100}>
                  <div className="about-feature-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <Wrench size={18} color="var(--secondary-blue)" />
                      <h4 className="about-feature-title">Technical Support</h4>
                    </div>
                    <p className="about-feature-desc">Skilled on-site machinery calibration, preventative servicing, and maintenance.</p>
                  </div>
                </Reveal>

                <Reveal direction="up" delay={200}>
                  <div className="about-feature-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <Shield size={18} color="var(--secondary-blue)" />
                      <h4 className="about-feature-title">Genuine Components</h4>
                    </div>
                    <p className="about-feature-desc">100% authentic spare parts, loopers, tension disks, and precision needles.</p>
                  </div>
                </Reveal>

                <Reveal direction="up" delay={300}>
                  <div className="about-feature-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <CheckCircle2 size={18} color="var(--secondary-blue)" />
                      <h4 className="about-feature-title">Turnkey Setup</h4>
                    </div>
                    <p className="about-feature-desc">Complete end-to-end stitching lines and finishing department installations.</p>
                  </div>
                </Reveal>

                <Reveal direction="up" delay={400}>
                  <div className="about-feature-box">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <MapPin size={18} color="var(--secondary-blue)" />
                      <h4 className="about-feature-title">Tirupur Location</h4>
                    </div>
                    <p className="about-feature-desc">Centrally situated near Usha Theatre for rapid parts dispatch and visits.</p>
                  </div>
                </Reveal>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Visual Machinery Display */}
          <Reveal direction="right" delay={200} duration={800}>
            <div>
              <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border-light)' }}>
                <img 
                  src="/assets/banners/veehold-banner.jpg" 
                  alt="Naresh & Naresh Syndicate Machinery Equipment" 
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                  onError={(e) => {
                    e.target.src = '/assets/hero/slide-1.jpg';
                  }}
                />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
