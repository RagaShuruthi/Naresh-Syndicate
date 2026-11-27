import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, ShoppingCart } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import { useCart } from '../context/CartContext';
import '../styles/header.css';

export default function Header({ onOpenShowroomModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { totalItems, openCart } = useCart();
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
      {/* Main Navigation Bar */}
      <div className="main-nav-bar">
        <div className="container main-nav-inner">
          {/* Logo with Exact Branding: NARESH & NARESH SYNDICATE */}
          <Link 
            to="/" 
            className="brand-logo-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <img 
              src="/assets/logo/company-logo.png" 
              alt="Naresh & Naresh Syndicate Logo" 
              className="brand-logo-img"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <div className="brand-text-block">
              <span className="brand-title">NARESH & NARESH SYNDICATE</span>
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
                <Link 
                  to="/contact" 
                  className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </nav>

          {/* Action Button: Cart, Enquire Now & Mobile Menu Toggle */}
          <div className="header-actions">
            <button
              type="button"
              onClick={openCart}
              aria-label="Open Enquiry Cart"
              id="headerCartBtn"
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              <ShoppingCart size={17} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span
                  style={{
                    backgroundColor: '#16A34A',
                    color: '#FFFFFF',
                    borderRadius: '999px',
                    padding: '0.1rem 0.45rem',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    lineHeight: 1.2,
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>

            <button 
              className="btn btn-primary"
              onClick={() => onOpenShowroomModal ? onOpenShowroomModal() : navigate('/contact')}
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
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>Contact Us</Link>
          </li>
          <li className="mobile-nav-item">
            <button 
              className="btn btn-primary" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem' }}
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenShowroomModal) onOpenShowroomModal();
                else navigate('/contact');
              }}
            >
              <span>Enquire Now</span>
              <ArrowRight size={16} />
            </button>
          </li>
        </ul>

        <div className="mobile-contact-block">
          <p><strong>Phone:</strong> {COMPANY_INFO.phone}</p>
          <p><strong>Email:</strong> {COMPANY_INFO.email}</p>
          <p><strong>Location:</strong> {COMPANY_INFO.address}</p>
        </div>
      </div>
    </header>
  );
}
