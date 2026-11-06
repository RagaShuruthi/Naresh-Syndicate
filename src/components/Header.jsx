import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Phone, Mail, MapPin, Menu, X, ArrowRight, Calendar, Search, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import '../styles/header.css';

export default function Header({ onOpenShowroomModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (target) => {
    setMobileMenuOpen(false);
    if (target.startsWith('/#')) {
      const hash = target.replace('/#', '');
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(target);
    }
  };

  return (
    <header className={`site-header ${isScrolled ? 'scrolled' : ''}`} id="siteHeader">
      {/* Top Industrial Bar */}
      <div style={{
        backgroundColor: '#0F172A',
        color: '#94A3B8',
        fontSize: '0.8rem',
        padding: '0.4rem 0',
        borderBottom: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={13} color="var(--accent-gold)" />
              {COMPANY_INFO.address}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Phone size={13} color="var(--accent-gold)" />
              {COMPANY_INFO.phone}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/track" style={{ color: '#E2E8F0', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              <Search size={12} color="var(--accent-gold)" />
              <span>Track Reference</span>
            </Link>

            <span style={{ color: '#475569' }}>|</span>

            <Link to="/admin" style={{ color: 'var(--accent-gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              <ShieldCheck size={13} />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="main-nav-bar">
        <div className="container main-nav-inner">
          {/* Logo with Exact Branding: NARESH SYNDICATES */}
          <Link 
            to="/" 
            className="brand-logo-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <img 
              src="/assets/logo/company-logo.png" 
              alt="Naresh Syndicates Logo" 
              className="brand-logo-img"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <div className="brand-text-block">
              <span className="brand-title">NARESH SYNDICATES</span>
              <span className="brand-subtitle">Garment Machinery & Automation</span>
            </div>
          </Link>

          {/* Desktop Nav: Home, About Us, Machines, Services, Contact Us */}
          <nav aria-label="Main Navigation">
            <ul className="desktop-nav-menu">
              <li>
                <Link 
                  to="/" 
                  className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                >
                  Home
                </Link>
              </li>
              <li>
                <button 
                  className="nav-link"
                  onClick={() => handleNavClick('/#about')}
                >
                  About Us
                </button>
              </li>
              <li>
                <Link 
                  to="/catalogue" 
                  className={`nav-link ${location.pathname === '/catalogue' ? 'active' : ''}`}
                >
                  Machines
                </Link>
              </li>
              <li>
                <button 
                  className="nav-link"
                  onClick={() => handleNavClick('/#process')}
                >
                  Services
                </button>
              </li>
              <li>
                <button 
                  className="nav-link"
                  onClick={() => handleNavClick('/#contact')}
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </nav>

          {/* Action Button: Enquire Now & Mobile Menu Toggle */}
          <div className="header-actions">
            <button 
              className="btn btn-primary"
              onClick={() => onOpenShowroomModal ? onOpenShowroomModal() : handleNavClick('/#contact')}
              id="headerEnquireBtn"
            >
              <span>Enquire Now</span>
              <ArrowRight size={15} />
            </button>

            <button 
              className="mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-list">
          <li className="mobile-nav-item">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          </li>
          <li className="mobile-nav-item">
            <a href="#about" onClick={(e) => { e.preventDefault(); handleNavClick('/#about'); }}>About Us</a>
          </li>
          <li className="mobile-nav-item">
            <Link to="/catalogue" onClick={() => setMobileMenuOpen(false)}>Machines</Link>
          </li>
          <li className="mobile-nav-item">
            <a href="#process" onClick={(e) => { e.preventDefault(); handleNavClick('/#process'); }}>Services</a>
          </li>
          <li className="mobile-nav-item">
            <a href="#contact" onClick={(e) => { e.preventDefault(); handleNavClick('/#contact'); }}>Contact Us</a>
          </li>
          <li className="mobile-nav-item">
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenShowroomModal) onOpenShowroomModal();
                else handleNavClick('/#contact');
              }}
            >
              <span>Enquire Now</span>
              <ArrowRight size={16} />
            </button>
          </li>
          <li className="mobile-nav-item" style={{ borderTop: '1px solid var(--border-medium)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
            <Link to="/track" onClick={() => setMobileMenuOpen(false)}>Track Request</Link>
          </li>
          <li className="mobile-nav-item">
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--accent-gold)' }}>
              ★ Admin Portal
            </Link>
          </li>
        </ul>

        <div className="mobile-contact-block">
          <p><strong>Call Us:</strong> {COMPANY_INFO.phone}</p>
          <p><strong>Email:</strong> {COMPANY_INFO.email}</p>
          <p><strong>Address:</strong> {COMPANY_INFO.address}</p>
        </div>
      </div>
    </header>
  );
}
