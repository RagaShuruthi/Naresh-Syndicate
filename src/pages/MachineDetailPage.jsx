import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Calendar, Package, Check, Phone, Mail, MapPin, 
  ShieldCheck, AlertCircle, RefreshCw, Send, CheckCircle2, MessageSquare 
} from 'lucide-react';
import BookingModal from '../components/BookingModal';
import ShowroomVisitModal from '../components/ShowroomVisitModal';
import { api } from '../services/api';
import { COMPANY_INFO } from '../data/products';
import { buildEnquiryWhatsAppUrl, openWhatsApp } from '../utils/whatsapp';
import { useCart } from '../context/CartContext';

export default function MachineDetailPage() {
  const { slug } = useParams();
  const { addToCart } = useCart();

  const [machine, setMachine] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);

  // Quick Enquiry Form state
  const [enquiryData, setEnquiryData] = useState({ name: '', phone: '', email: '', message: '' });
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [lastEnquiryUrl, setLastEnquiryUrl] = useState('');

  useEffect(() => {
    fetchMachineDetail();
    window.scrollTo(0, 0);
  }, [slug]);

  const fetchMachineDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMachineDetail(slug);
      if (res.success && res.machine) {
        setMachine(res.machine);
        setSelectedImageIndex(0);
      } else {
        setError(res.message || 'Machine not found.');
      }
    } catch (err) {
      setError(err.message || 'Unable to retrieve machine details.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiryData.name.trim() || !enquiryData.phone.trim()) return;

    setEnquiryLoading(true);
    try {
      const res = await api.submitEnquiry({
        machineId: machine.id,
        machineName: machine.name,
        name: enquiryData.name.trim(),
        phone: enquiryData.phone.trim(),
        email: enquiryData.email || undefined,
        message: enquiryData.message ? enquiryData.message.trim() : `Enquiry regarding ${machine.name} specifications and pricing.`
      });

      const refNo = res.referenceNo || `ENQ-${Date.now().toString().slice(-6)}`;
      const waUrl = res.whatsappUrl || buildEnquiryWhatsAppUrl({
        referenceNo: refNo,
        name: enquiryData.name.trim(),
        phone: enquiryData.phone.trim(),
        machineName: machine.name,
        message: enquiryData.message.trim()
      });

      setLastEnquiryUrl(waUrl);
      setEnquirySubmitted(true);
      openWhatsApp(waUrl);
    } catch (err) {
      console.warn('Backend enquiry error, opening WhatsApp directly:', err);
      const fallbackWaUrl = buildEnquiryWhatsAppUrl({
        name: enquiryData.name.trim(),
        phone: enquiryData.phone.trim(),
        machineName: machine.name,
        message: enquiryData.message.trim()
      });
      setLastEnquiryUrl(fallbackWaUrl);
      setEnquirySubmitted(true);
      openWhatsApp(fallbackWaUrl);
    } finally {
      setEnquiryLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--primary-navy)' }}>Loading machine specifications...</div>
      </div>
    );
  }

  if (error || !machine) {
    return (
      <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>
        <AlertCircle size={56} color="#B91C1C" style={{ margin: '0 auto 1.5rem auto' }} />
        <h2 style={{ fontSize: '2rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>
          Machine Listing Not Found
        </h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto 2rem auto' }}>
          This garment machinery model may have been retired or the link is incorrect. Please check our active inventory.
        </p>
        <Link to="/catalogue" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Return to Machine Catalogue</span>
        </Link>
      </div>
    );
  }

  const images = machine.images && machine.images.length > 0 
    ? machine.images 
    : [{ image_url: machine.image || '/assets/products/singer-machine.jpg' }];

  const currentImage = images[selectedImageIndex]?.image_url || '/assets/products/singer-machine.jpg';

  return (
    <div className="machine-detail-page" style={{ paddingTop: '2rem', paddingBottom: '5rem' }}>
      <div className="container">
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.75rem' }}>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link to="/catalogue" style={{ color: 'inherit', textDecoration: 'none' }}>Machinery Catalogue</Link>
          <span>/</span>
          <span style={{ color: 'var(--primary-navy)', fontWeight: 600 }}>{machine.name}</span>
        </div>

        {/* Main Machine Grid: Left Gallery | Right Specs & Booking Actions */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '3rem',
          marginBottom: '4rem'
        }}>
          {/* Left: Image Gallery */}
          <div>
            {/* Primary Main Image Frame */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              height: '420px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <img 
                src={currentImage} 
                alt={machine.name} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = '/assets/products/singer-machine.jpg'; }}
              />

              <span 
                className={`status-badge status-${(machine.availability || 'available').toLowerCase()}`}
                style={{ position: 'absolute', top: '1rem', left: '1rem', boxShadow: '0 2px 4px rgba(0,0,0,0.15)' }}
              >
                {machine.availability || 'Available'}
              </span>
            </div>

            {/* Thumbnail Selector Strip */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    style={{
                      width: '76px',
                      height: '76px',
                      borderRadius: 'var(--radius-sm)',
                      border: selectedImageIndex === idx ? '2px solid var(--accent-gold)' : '1px solid var(--border-medium)',
                      overflow: 'hidden',
                      padding: 0,
                      cursor: 'pointer',
                      flexShrink: 0,
                      opacity: selectedImageIndex === idx ? 1 : 0.7,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <img 
                      src={img.image_url} 
                      alt={`Thumbnail ${idx + 1}`} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = '/assets/products/singer-machine.jpg'; }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Technical Service Assurances */}
            <div style={{
              marginTop: '1.75rem',
              backgroundColor: 'var(--bg-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem',
              border: '1px solid var(--border-light)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <ShieldCheck size={20} color="var(--accent-gold)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-navy)' }}>
                  Certified Warranty
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Check size={20} color="#16A34A" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-navy)' }}>
                  100% Genuine Parts
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <MapPin size={20} color="var(--primary-navy)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-navy)' }}>
                  Tirupur Showroom Test
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <CheckCircle2 size={20} color="var(--accent-gold)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-navy)' }}>
                  Technician Installation
                </span>
              </div>
            </div>
          </div>

          {/* Right: Machine Specifications, Pricing & CTAs */}
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="section-badge" style={{ marginBottom: '0.5rem' }}>
                {machine.category_name || 'Industrial Sewing Machine'}
              </span>

              <h1 style={{ fontSize: '2.4rem', color: 'var(--primary-navy)', lineHeight: 1.2, marginBottom: '0.5rem' }}>
                {machine.name}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  Model: <strong>{machine.model_no || machine.id}</strong>
                </span>

                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Manufacturer: <strong>{machine.manufacturer || 'Naresh Syndicate Certified'}</strong>
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem 1.5rem',
              marginBottom: '1.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Commercial Quotation
                </span>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                  {machine.price_display || (machine.price ? `₹${machine.price.toLocaleString('en-IN')}` : 'Quotation on Request')}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Showroom Status
                </span>
                <div>
                  <span className={`status-badge status-${(machine.availability || 'available').toLowerCase()}`}>
                    {machine.availability || 'Available'}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              {machine.detailed_description || machine.description}
            </p>

            {/* Primary Action Buttons: Book This Machine & Schedule Visit */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.75rem',
              marginBottom: '2rem'
            }}>
              <button 
                type="button"
                className="btn btn-primary"
                style={{ padding: '0.85rem 1.15rem', fontSize: '0.92rem', justifyContent: 'center' }}
                disabled={machine.availability === 'Unavailable'}
                onClick={() => addToCart(machine, 1)}
                id="detailBookBtn"
              >
                <Package size={17} />
                <span>Add to Cart</span>
              </button>

              <button 
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.85rem 1.15rem', fontSize: '0.92rem', justifyContent: 'center', border: '1px solid #16A34A', color: '#16A34A', backgroundColor: '#F0FDF4' }}
                onClick={() => {
                  const waUrl = buildEnquiryWhatsAppUrl({
                    name: 'Customer',
                    phone: 'Website Visitor',
                    machineName: machine.name,
                    message: `Hello Naresh Syndicate, I want to enquire about ${machine.name} (Model: ${machine.model_no || machine.id}). Please share pricing and factory availability.`
                  });
                  openWhatsApp(waUrl);
                }}
              >
                <MessageSquare size={17} color="#16A34A" />
                <span>WhatsApp Enquiry</span>
              </button>

              <button 
                type="button"
                className="btn btn-outline-navy"
                style={{ padding: '0.85rem 1.15rem', fontSize: '0.92rem', justifyContent: 'center' }}
                onClick={() => setShowVisitModal(true)}
                id="detailVisitBtn"
              >
                <Calendar size={17} />
                <span>Schedule Visit</span>
              </button>
            </div>

            {/* Direct Phone Enquiries Hotline */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '1rem',
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '2.5rem'
            }}>
              <Phone size={24} color="#1E40AF" />
              <div>
                <span style={{ fontSize: '0.8rem', color: '#1E40AF', textTransform: 'uppercase', fontWeight: 700 }}>
                  Need Immediate Technical Advice?
                </span>
                <div style={{ fontWeight: 700, color: '#1E3A8A', fontSize: '1.05rem' }}>
                  Call Tirupur Desk: <a href={`tel:${COMPANY_INFO.phone}`} style={{ color: 'inherit' }}>{COMPANY_INFO.phone}</a>
                </div>
              </div>
            </div>

            {/* Quick Inquiry Form */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid var(--border-medium)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '0.25rem' }}>
                Enquire About {machine.name}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Leave your contact details and our machine engineer will provide complete brochures and factory delivery terms.
              </p>

              {enquirySubmitted ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
                  <CheckCircle2 size={40} style={{ margin: '0 auto 0.5rem auto', color: '#16A34A' }} />
                  <div style={{ fontWeight: 700, color: 'var(--primary-navy)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                    Enquiry Details Dispatched!
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                    Your contact details for <strong>{machine.name}</strong> have been sent to our sales desk.
                  </div>
                  {lastEnquiryUrl && (
                    <a 
                      href={lastEnquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{
                        backgroundColor: '#16A34A',
                        borderColor: '#16A34A',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        padding: '0.65rem 1rem',
                        fontSize: '0.85rem',
                        marginBottom: '0.75rem',
                        width: '100%'
                      }}
                    >
                      <MessageSquare size={16} />
                      <span>Send / Reopen on WhatsApp</span>
                    </a>
                  )}
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    style={{ width: '100%', fontSize: '0.85rem' }}
                    onClick={() => {
                      setEnquirySubmitted(false);
                      setEnquiryData({ name: '', phone: '', email: '', message: '' });
                    }}
                  >
                    Send Another Question
                  </button>
                </div>
              ) : (
                <form onSubmit={handleQuickEnquiry}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <input 
                      type="text" 
                      required
                      placeholder="Your Name *"
                      value={enquiryData.name}
                      onChange={(e) => setEnquiryData({ ...enquiryData, name: e.target.value })}
                      style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.85rem' }}
                    />
                    <input 
                      type="tel" 
                      required
                      placeholder="Phone / WhatsApp *"
                      value={enquiryData.phone}
                      onChange={(e) => setEnquiryData({ ...enquiryData, phone: e.target.value })}
                      style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.85rem' }}
                    />
                  </div>

                  <textarea 
                    rows={2}
                    placeholder="Specific questions about stitch length, motor speed, or accessories..."
                    value={enquiryData.message}
                    onChange={(e) => setEnquiryData({ ...enquiryData, message: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.85rem', marginBottom: '0.75rem' }}
                  />

                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '0.65rem', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    disabled={enquiryLoading}
                  >
                    <MessageSquare size={15} />
                    <span>{enquiryLoading ? 'Submitting & Opening WhatsApp...' : 'Submit Enquiry & Send to WhatsApp'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Technical Specifications Table */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-md)',
          padding: '2rem',
          marginBottom: '4rem',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '1.25rem', borderBottom: '2px solid var(--border-light)', paddingBottom: '0.75rem' }}>
            Technical Specifications & Performance Attributes
          </h2>

          {machine.specs && machine.specs.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.925rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '2px solid var(--border-medium)' }}>
                    <th style={{ padding: '0.75rem 1rem', color: 'var(--primary-navy)' }}>Specification</th>
                    <th style={{ padding: '0.75rem 1rem', color: 'var(--primary-navy)' }}>Details & Operational Parameters</th>
                  </tr>
                </thead>
                <tbody>
                  {machine.specs.map((spec, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-secondary)', width: '35%' }}>
                        {spec.spec_title || `Feature ${idx + 1}`}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--primary-navy)' }}>
                        {spec.spec_value}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Factory Availability
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--primary-navy)' }}>
                      {machine.availability} ({machine.inventory_count || 1} unit(s) in Tirupur stock)
                    </td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Service & Support
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--primary-navy)' }}>
                      On-site technician installation across Tamil Nadu and India garment manufacturing clusters.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)' }}>
              Standard industrial specifications apply. Please contact our technical desk for complete parameter data sheets.
            </p>
          )}
        </div>

        {/* Related Machines from Same Category */}
        {machine.related && machine.related.length > 0 && (
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--primary-navy)', marginBottom: '1.5rem' }}>
              Related Equipment in {machine.category_name}
            </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.5rem'
            }}>
              {machine.related.map(rel => (
                <div key={rel.id} className="product-card">
                  <div className="product-image-container">
                    <img 
                      src={rel.image || '/assets/products/singer-machine.jpg'} 
                      alt={rel.name} 
                      className="product-img"
                      onError={(e) => { e.target.src = '/assets/products/singer-machine.jpg'; }}
                    />
                    <span className="product-category-tag">{rel.category_name}</span>
                  </div>
                  <div className="product-card-body">
                    <h3 className="product-name" style={{ fontSize: '1.1rem' }}>
                      <Link to={`/machines/${rel.slug || rel.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {rel.name}
                      </Link>
                    </h3>
                    <p className="product-desc" style={{ fontSize: '0.85rem' }}>{rel.description}</p>
                    <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
                      <Link to={`/machines/${rel.slug || rel.id}`} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                        <span>View Model</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal 
        machine={machine}
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
      />

      {/* Showroom Visit Modal */}
      <ShowroomVisitModal 
        machine={machine}
        isOpen={showVisitModal}
        onClose={() => setShowVisitModal(false)}
      />
    </div>
  );
}
