import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  CheckCircle2,
  User,
  Phone,
  Mail,
  Building2,
  Calendar,
  Package,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { buildCartEnquiryWhatsAppUrl, openWhatsApp } from '../utils/whatsapp';

const TOTAL_STEPS = 6;

export default function CartSidebar() {
  const {
    cartItems,
    totalItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // 'cart' | 'wizard' | 'done'
  const [mode, setMode] = useState('cart');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [refNo, setRefNo] = useState('');

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    companyName: '',
    preferredDate: '',
    notes: '',
  });

  useEffect(() => {
    if (!isCartOpen) {
      setError('');
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const resetWizard = () => {
    setMode('cart');
    setStep(1);
    setError('');
  };

  const handleStartEnquiry = () => {
    if (cartItems.length === 0) return;
    setError('');
    setStep(1);
    setMode('wizard');
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1 && !form.customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (step === 2) {
      const digits = form.customerPhone.replace(/[^0-9]/g, '');
      if (digits.length < 10) {
        setError('Please enter a valid 10-digit phone or WhatsApp number.');
        return;
      }
    }
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    setError('');
    if (step > 1) {
      setStep(step - 1);
    } else {
      setMode('cart');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      if (step < TOTAL_STEPS) handleNextStep();
    }
  };

  const handleProceedToWhatsApp = async () => {
    setSubmitting(true);
    setError('');

    const itemsSummary = cartItems
      .map((i) => `${i.name} (${i.model_no}) x ${i.quantity}`)
      .join(', ');

    const combinedMessage = [
      `Cart Machines: ${itemsSummary}`,
      form.companyName.trim() ? `Company: ${form.companyName.trim()}` : null,
      form.preferredDate ? `Preferred Date: ${form.preferredDate}` : null,
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    let generatedRef = `ENQ-${Date.now().toString().slice(-6)}`;

    try {
      const res = await api.submitEnquiry({
        name: form.customerName.trim(),
        phone: form.customerPhone.trim(),
        email: form.customerEmail.trim() || undefined,
        machineId: cartItems[0]?.id || 'general-inquiry',
        machineName:
          cartItems.length === 1
            ? `${cartItems[0].name} (Qty: ${cartItems[0].quantity})`
            : `${cartItems.length} Machines (${itemsSummary})`,
        message: combinedMessage,
      });
      if (res?.referenceNo) {
        generatedRef = res.referenceNo;
      }
    } catch (err) {
      console.warn('Backend cart enquiry log warning, proceeding to WhatsApp:', err.message);
    }

    const waUrl = buildCartEnquiryWhatsAppUrl({
      referenceNo: generatedRef,
      items: cartItems,
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      customerEmail: form.customerEmail.trim(),
      companyName: form.companyName.trim(),
      preferredDate: form.preferredDate,
      notes: form.notes.trim(),
    });

    setRefNo(generatedRef);
    setWhatsappUrl(waUrl);
    setMode('done');
    setSubmitting(false);
    openWhatsApp(waUrl);
  };

  const handleDoneClose = () => {
    clearCart();
    setMode('cart');
    setStep(1);
    closeCart();
  };

  return (
    <div
      onClick={closeCart}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(3px)',
        zIndex: 10000,
        display: 'flex',
        justifyContent: 'flex-start',
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="Enquiry Cart Sidebar"
        style={{
          width: '420px',
          maxWidth: '92vw',
          height: '100%',
          backgroundColor: '#FFFFFF',
          boxShadow: '8px 0 30px rgba(15, 23, 42, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.15rem 1.25rem',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ShoppingCart size={20} color="#F59E0B" />
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
                {mode === 'cart'
                  ? `Enquiry Cart (${totalItems})`
                  : mode === 'wizard'
                  ? `Step ${step} of ${TOTAL_STEPS}`
                  : 'Enquiry Ready'}
              </h2>
              <p style={{ fontSize: '0.75rem', margin: 0, color: '#CBD5E1' }}>
                {mode === 'cart'
                  ? 'Add machines, then click Enquire'
                  : mode === 'wizard'
                  ? 'Enter your details one by one'
                  : `Reference: ${refNo}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close Cart Sidebar"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
          {mode === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#64748B' }}>
                  <Package size={44} color="#CBD5E1" style={{ margin: '0 auto 1rem' }} />
                  <p style={{ fontWeight: 600, color: '#0F172A', marginBottom: '0.4rem' }}>
                    Your enquiry cart is empty
                  </p>
                  <p style={{ fontSize: '0.875rem' }}>
                    Click &ldquo;Add to Cart&rdquo; on any garment machine to add it here and enquire via WhatsApp.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        padding: '0.75rem',
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = '/assets/products/singer-machine.jpg';
                        }}
                        style={{
                          width: '58px',
                          height: '58px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid #E2E8F0',
                          flexShrink: 0,
                        }}
                      />

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: '#0F172A',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.45rem' }}>
                          {item.model_no} • {item.category_name}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              background: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '22px', textAlign: 'center' }}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '6px',
                              border: '1px solid #CBD5E1',
                              background: '#FFFFFF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#DC2626',
                          cursor: 'pointer',
                          padding: '0.35rem',
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {mode === 'wizard' && (
            <div onKeyDown={handleKeyDown}>
              {/* Progress Bar */}
              <div
                style={{
                  height: '6px',
                  backgroundColor: '#E2E8F0',
                  borderRadius: '999px',
                  marginBottom: '1.5rem',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${(step / TOTAL_STEPS) * 100}%`,
                    height: '100%',
                    backgroundColor: '#16A34A',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    backgroundColor: '#FEF2F2',
                    border: '1px solid #FECACA',
                    color: '#B91C1C',
                    fontSize: '0.85rem',
                    marginBottom: '1rem',
                  }}
                >
                  {error}
                </div>
              )}

              {step === 1 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <User size={18} color="#0F172A" />
                    <label htmlFor="cartStepName" style={{ fontWeight: 700, fontSize: '1rem', color: '#0F172A' }}>
                      What is your Full Name? *
                    </label>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.85rem' }}>
                    So our Tirupur sales engineer knows who to address.
                  </p>
                  <input
                    id="cartStepName"
                    type="text"
                    autoFocus
                    placeholder="e.g., Ramesh Kumar"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>
              )}

              {step === 2 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Phone size={18} color="#0F172A" />
                    <label htmlFor="cartStepPhone" style={{ fontWeight: 700, fontSize: '1rem', color: '#0F172A' }}>
                      Your Phone / WhatsApp Number? *
                    </label>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.85rem' }}>
                    We will send quotation and machine availability to this number.
                  </p>
                  <input
                    id="cartStepPhone"
                    type="tel"
                    autoFocus
                    placeholder="e.g., 9876543210"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>
              )}

              {step === 3 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Mail size={18} color="#0F172A" />
                    <label htmlFor="cartStepEmail" style={{ fontWeight: 700, fontSize: '1rem', color: '#0F172A' }}>
                      Email Address (Optional)
                    </label>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.85rem' }}>
                    Enter your email if you also want a formal PDF proforma quotation, or skip this step.
                  </p>
                  <input
                    id="cartStepEmail"
                    type="email"
                    autoFocus
                    placeholder="e.g., purchase@factory.com"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>
              )}

              {step === 4 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Building2 size={18} color="#0F172A" />
                    <label htmlFor="cartStepCompany" style={{ fontWeight: 700, fontSize: '1rem', color: '#0F172A' }}>
                      Factory / Company Name (Optional)
                    </label>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '0.85rem' }}>
                    Share your garment unit or company name if applicable.
                  </p>
                  <input
                    id="cartStepCompany"
                    type="text"
                    autoFocus
                    placeholder="e.g., Classic Polo Apparels"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>
              )}

              {step === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <Calendar size={18} color="#0F172A" />
                      <label htmlFor="cartStepDate" style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0F172A' }}>
                        Preferred Delivery / Inspection Date (Optional)
                      </label>
                    </div>
                    <input
                      id="cartStepDate"
                      type="date"
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.7rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '0.92rem',
                      }}
                    />
                  </div>

                  <div>
                    <label htmlFor="cartStepNotes" style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0F172A', display: 'block', marginBottom: '0.4rem' }}>
                      Special Requirements / Notes (Optional)
                    </label>
                    <textarea
                      id="cartStepNotes"
                      rows={3}
                      placeholder="Fabric type, needle gauge, voltage, or delivery location..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.7rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '0.9rem',
                        resize: 'vertical',
                      }}
                    />
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.75rem' }}>
                    Confirm Your Enquiry Details
                  </h3>

                  <div
                    style={{
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '0.9rem',
                      marginBottom: '1rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '0.4rem' }}>
                      Selected Machines ({totalItems} units):
                    </div>
                    <ul style={{ margin: '0 0 0.75rem 1.1rem', padding: 0, color: '#334155' }}>
                      {cartItems.map((i) => (
                        <li key={i.id} style={{ marginBottom: '0.2rem' }}>
                          <strong>{i.name}</strong> ({i.model_no}) &times; {i.quantity}
                        </li>
                      ))}
                    </ul>

                    <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.65rem', color: '#334155', lineHeight: 1.6 }}>
                      <div><strong>Name:</strong> {form.customerName}</div>
                      <div><strong>Phone / WhatsApp:</strong> {form.customerPhone}</div>
                      {form.customerEmail && <div><strong>Email:</strong> {form.customerEmail}</div>}
                      {form.companyName && <div><strong>Company:</strong> {form.companyName}</div>}
                      {form.preferredDate && <div><strong>Preferred Date:</strong> {form.preferredDate}</div>}
                      {form.notes && <div><strong>Notes:</strong> {form.notes}</div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'done' && (
            <div style={{ textAlign: 'center', padding: '2rem 0.5rem' }}>
              <CheckCircle2 size={52} color="#16A34A" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
                Enquiry Ready on WhatsApp!
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '1.25rem' }}>
                Reference: <strong>{refNo}</strong>
                <br />
                Your cart machines and details have been sent to WhatsApp (+91 89460 11364).
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  padding: '0.8rem 1rem',
                  borderRadius: '8px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  textDecoration: 'none',
                  marginBottom: '0.75rem',
                }}
              >
                <MessageSquare size={18} />
                <span>Open WhatsApp Again</span>
              </a>

              <button
                type="button"
                onClick={handleDoneClose}
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Done & Clear Cart
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {mode === 'cart' && cartItems.length > 0 && (
          <div
            style={{
              padding: '1rem 1.25rem',
              borderTop: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
            }}
          >
            <button
              type="button"
              onClick={handleStartEnquiry}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'center',
                backgroundColor: '#16A34A',
                color: '#FFFFFF',
                padding: '0.8rem 1rem',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <MessageSquare size={18} />
              <span>Enquire via WhatsApp ({totalItems})</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={clearCart}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#64748B',
                fontSize: '0.8rem',
                cursor: 'pointer',
                padding: '0.25rem',
              }}
            >
              Clear Cart
            </button>
          </div>
        )}

        {mode === 'wizard' && (
          <div
            style={{
              padding: '1rem 1.25rem',
              borderTop: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              onClick={handlePrevStep}
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <ArrowLeft size={16} />
              <span>{step === 1 ? 'Cart' : 'Back'}</span>
            </button>

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="btn btn-primary"
                style={{ flex: 1, justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <span>{step >= 3 && step <= 5 ? 'Next / Skip' : 'Next'}</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleProceedToWhatsApp}
                className="btn"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  border: 'none',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                }}
              >
                <MessageSquare size={17} />
                <span>{submitting ? 'Preparing...' : 'Proceed to WhatsApp'}</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
