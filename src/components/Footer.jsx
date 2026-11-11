import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { COMPANY_INFO, PRODUCT_CATEGORIES } from '../data/products';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Col 1: Brand & Identity */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <img 
                src="/assets/logo/company-logo.png" 
                alt="Naresh & Naresh Syndicate" 
                style={{ height: '42px', width: 'auto', backgroundColor: '#FFFFFF', padding: '4px', borderRadius: '4px' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div>
                <p style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.1 }}>
                  NARESH & NARESH
                </p>
                <p style={{ color: '#93C5FD', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em' }}>
                  SYNDICATE TIRUPUR
                </p>
              </div>
            </div>

            <p style={{ color: '#94A3B8', fontSize: '0.875rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Serving the textile and garment export industry with high-precision industrial sewing machinery, steam finishing tables, factory workstations, and authentic replacement parts.
            </p>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.75rem', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <ShieldCheck size={16} color="#38BDF8" />
              <span style={{ fontSize: '0.775rem', color: '#E2E8F0' }}>Authorized Industrial Distributor</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="footer-col-title">Navigation</h4>
            <ul className="footer-link-list">
              <li>
                <Link to="/">Home Overview</Link>
              </li>
              <li>
                <Link to="/catalogue">Full Machinery Catalogue</Link>
              </li>
              <li>
                <Link to="/contact">Contact & Showroom</Link>
              </li>
              <li>
                <Link to="/track">Track Booking & Visits</Link>
              </li>
              <li>
                <Link to="/admin">Admin Management Portal</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Product Divisions */}
          <div>
            <h4 className="footer-col-title">Equipment Divisions</h4>
            <ul className="footer-link-list">
              {PRODUCT_CATEGORIES.map(cat => (
                <li key={cat.id}>
                  <Link to={`/catalogue?category=${cat.id}`}>
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li><Link to="/catalogue">Genuine Spare Parts</Link></li>
            </ul>
          </div>

          {/* Col 4: Verified Tirupur Location & Contact */}
          <div>
            <h4 className="footer-col-title">Showroom & Support</h4>

            <div className="footer-contact-item">
              <MapPin size={18} color="#38BDF8" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Location:</strong>
                <p>
                  <a 
                    href="https://www.google.com/maps/search/?api=1&query=Naresh+%26+Naresh+Syndicate+Near+Usha+Theatre+Tirupur" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: '#CBD5E1' }}
                    title="View in Google Maps"
                  >
                    {COMPANY_INFO.address} ↗
                  </a>
                </p>
              </div>
            </div>

            <div className="footer-contact-item">
              <Phone size={18} color="#38BDF8" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Phone Sales:</strong>
                <p><a href={`tel:${COMPANY_INFO.phone}`} style={{ color: '#CBD5E1' }}>{COMPANY_INFO.phone}</a></p>
              </div>
            </div>

            <div className="footer-contact-item">
              <Mail size={18} color="#38BDF8" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Official Email:</strong>
                <p><a href={`mailto:${COMPANY_INFO.email}`} style={{ color: '#CBD5E1' }}>{COMPANY_INFO.email}</a></p>
              </div>
            </div>

            <div className="footer-contact-item">
              <Clock size={18} color="#38BDF8" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Hours:</strong>
                <p style={{ color: '#CBD5E1', fontSize: '0.85rem' }}>{COMPANY_INFO.workingHours}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p style={{ fontSize: '0.825rem', color: '#64748B' }}>
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All Rights Reserved. Tirupur, Tamil Nadu.
          </p>
          <p style={{ fontSize: '0.825rem', color: '#64748B' }}>
            B2B Garment Machinery Catalogue & Appointment Management
          </p>
        </div>
      </div>
    </footer>
  );
}
