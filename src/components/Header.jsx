import React, { useState } from 'react';
import { Phone, Mail, MapPin, Menu, X, ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import '../styles/header.css';

export default function Header({ currentSection = 'home', onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(sectionId);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="site-header" id="siteHeader">
      {/* Top Info Bar */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <ul className="top-contact-list">
            <li className="top-contact-item">
              <MapPin size={14} className="text-accent" />
              <span>{COMPANY_INFO.address}</span>
            </li>
            <li className="top-contact-item">
              <Phone size={14} className="text-accent" />
              <a href={`tel:${COMPANY_INFO.phone}`}>{COMPANY_INFO.phone}</a>
            </li>
            <li className="top-contact-item">
              <Mail size={14} className="text-accent" />
              <a href={`mailto:${COMPANY_INFO.email}`}>{COMPANY_INFO.email}</a>
            </li>
          </ul>
          <div className="top-badge">
            Garment Machinery Specialists • Tirupur Hub
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="main-nav-bar">
        <div className="container main-nav-inner">
          {/* Logo */}
          <a 
            href="#home" 
            className="brand-logo-link"
            onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}
          >
            <img 
              src="/assets/logo/company-logo.png" 
              alt="Naresh & Naresh Syndicate Logo" 
              className="brand-logo-img"
              onError={(e) => {
                // Graceful fallback to text if image blocked
                e.target.style.display = 'none';
              }}
            />
            <div className="brand-text-block">
              <span className="brand-title">NARESH & NARESH</span>
              <span className="brand-subtitle">Syndicate Machinery</span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav aria-label="Main Navigation">
            <ul className="desktop-nav-menu">
              <li>
                <button 
                  className={`nav-link ${currentSection === 'home' ? 'active' : ''}`}
                  onClick={() => handleNavClick('home')}
                >
                  Home
                </button>
              </li>
              <li>
                <button 
                  className={`nav-link ${currentSection === 'categories' ? 'active' : ''}`}
                  onClick={() => handleNavClick('categories')}
                >
                  Categories
                </button>
              </li>
              <li>
                <button 
                  className={`nav-link ${currentSection === 'products' ? 'active' : ''}`}
                  onClick={() => handleNavClick('products')}
                >
                  Machines
                </button>
              </li>
              <li>
                <button 
                  className={`nav-link ${currentSection === 'about' ? 'active' : ''}`}
                  onClick={() => handleNavClick('about')}
                >
                  About Us
                </button>
              </li>
              <li>
                <button 
                  className={`nav-link ${currentSection === 'contact' ? 'active' : ''}`}
                  onClick={() => handleNavClick('contact')}
                >
                  Contact
                </button>
              </li>
            </ul>
          </nav>

          {/* Action Button & Mobile Toggle */}
          <div className="header-actions">
            <button 
              className="btn btn-primary"
              onClick={() => handleNavClick('contact')}
              id="headerEnquireBtn"
            >
              <span>Enquire Now</span>
              <ArrowRight size={16} />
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
            <a href="#home" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>Home</a>
          </li>
          <li className="mobile-nav-item">
            <a href="#categories" onClick={(e) => { e.preventDefault(); handleNavClick('categories'); }}>Product Categories</a>
          </li>
          <li className="mobile-nav-item">
            <a href="#products" onClick={(e) => { e.preventDefault(); handleNavClick('products'); }}>Machinery Catalog</a>
          </li>
          <li className="mobile-nav-item">
            <a href="#about" onClick={(e) => { e.preventDefault(); handleNavClick('about'); }}>About Naresh Syndicate</a>
          </li>
          <li className="mobile-nav-item">
            <a href="#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>Contact & Location</a>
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
