import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Clock, CheckCircle2, AlertCircle, Calendar, Package, MapPin, Phone } from 'lucide-react';
import { api } from '../services/api';
import { COMPANY_INFO } from '../data/products';

export default function TrackingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';

  const [referenceNo, setReferenceNo] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [record, setRecord] = useState(null);
  const [recordType, setRecordType] = useState(''); // 'booking' or 'appointment'

  useEffect(() => {
    if (initialRef.trim()) {
      handleLookup(initialRef.trim());
    }
  }, [initialRef]);

  const handleLookup = async (ref) => {
    const cleanRef = (ref || referenceNo).trim().toUpperCase();
    if (!cleanRef) return;

    setLoading(true);
    setError('');
    setRecord(null);

    try {
      if (cleanRef.startsWith('GMA')) {
        // Appointment inquiry
        const res = await api.trackAppointment(cleanRef);
        if (res.success && res.appointment) {
          setRecord(res.appointment);
          setRecordType('appointment');
        } else {
          setError(res.message || 'No appointment found with this reference.');
        }
      } else {
        // Default: Booking inquiry
        const res = await api.trackBooking(cleanRef);
        if (res.success && res.booking) {
          setRecord(res.booking);
          setRecordType('booking');
        } else {
          // If not found, try appointment just in case prefix is different
          try {
            const apptRes = await api.trackAppointment(cleanRef);
            if (apptRes.success && apptRes.appointment) {
              setRecord(apptRes.appointment);
              setRecordType('appointment');
              return;
            }
          } catch {
            // ignore fallback error
          }
          setError(res.message || 'No booking record found for this reference.');
        }
      }
    } catch (err) {
      setError(err.message || 'Reference lookup failed. Please double check the number.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (referenceNo.trim()) {
      setSearchParams({ ref: referenceNo.trim() });
      handleLookup(referenceNo.trim());
    }
  };

  return (
    <div className="tracking-page" style={{ paddingTop: '3rem', paddingBottom: '6rem', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <div className="section-header" style={{ marginBottom: '2rem' }}>
          <span className="section-badge">Live Status Verification</span>
          <h1 className="section-title" style={{ fontSize: '2.2rem' }}>
            Track Request Status
          </h1>
          <p className="section-subtitle">
            Enter your booking or showroom appointment reference code (e.g. <code>GMB-2026-XXXXXX</code> or <code>GMA-2026-XXXXXX</code>) to view live review updates.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-medium)',
          borderRadius: 'var(--radius-md)',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '2rem'
        }}>
          <form onSubmit={onSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
              <input 
                type="text"
                placeholder="e.g. GMB-2026-A1B2C3 or GMA-2026-X1Y2Z3"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  padding: '0.8rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-medium)',
                  fontSize: '1rem',
                  fontFamily: 'monospace',
                  letterSpacing: '0.05em'
                }}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading || !referenceNo.trim()}
              style={{ padding: '0.8rem 1.5rem' }}
            >
              <Search size={16} />
              <span>{loading ? 'Searching...' : 'Track'}</span>
            </button>
          </form>
        </div>

        {/* Error Notification */}
        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            color: '#B91C1C',
            border: '1px solid #FCA5A5',
            borderRadius: 'var(--radius-sm)',
            padding: '1rem 1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Live Result Details */}
        {record && (
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--border-medium)',
            borderRadius: 'var(--radius-md)',
            padding: '2rem',
            boxShadow: 'var(--shadow-sm)'
          }}>
            {/* Top Status Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid var(--border-light)',
              marginBottom: '1.5rem'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {recordType === 'booking' ? 'Machine Booking Request' : 'Showroom Inspection Visit'}
                </span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-navy)', fontFamily: 'monospace' }}>
                  {record.reference_no}
                </div>
              </div>

              <div>
                <span className={`status-badge status-${(record.status || 'pending').toLowerCase()}`} style={{ fontSize: '0.95rem', padding: '0.4rem 0.9rem' }}>
                  {record.status}
                </span>
              </div>
            </div>

            {/* Record Summary Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              backgroundColor: 'var(--bg-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem',
              marginBottom: '2rem'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Customer Name
                </span>
                <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                  {record.customer_name}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  {recordType === 'booking' ? 'Selected Machinery' : 'Machine To Inspect'}
                </span>
                <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                  {record.machine_name}
                </div>
              </div>

              {recordType === 'booking' ? (
                <>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Requested Quantity
                    </span>
                    <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                      {record.quantity || 1} Unit(s)
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Preferred Setup Date
                    </span>
                    <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                      {record.preferred_date ? new Date(record.preferred_date).toLocaleDateString() : 'Earliest Available'}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Showroom Visit Date
                    </span>
                    <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>
                      {record.visit_date}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Scheduled Time Slot
                    </span>
                    <div style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>
                      {record.time_slot}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Status History Timeline */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={18} color="var(--accent-gold)" />
                <span>Audit & Review Timeline</span>
              </h3>

              {record.history && record.history.length > 0 ? (
                <div style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--border-medium)', marginLeft: '0.5rem' }}>
                  {record.history.map((h, idx) => (
                    <div key={idx} style={{ marginBottom: '1.25rem', position: 'relative' }}>
                      <div style={{
                        position: 'absolute',
                        left: '-1.95rem',
                        top: '0.2rem',
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: idx === record.history.length - 1 ? 'var(--accent-gold)' : '#94A3B8',
                        border: '2px solid #FFFFFF'
                      }} />
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className={`status-badge status-${(h.to_status || '').toLowerCase()}`} style={{ fontSize: '0.75rem' }}>
                          {h.to_status}
                        </span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {new Date(h.created_at).toLocaleString()}
                        </span>
                      </div>
                      {h.note && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.35rem 0 0 0' }}>
                          {h.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Request logged. Awaiting technical desk assignment.
                </p>
              )}
            </div>

            {/* Assistance Contact Box */}
            <div style={{
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 'var(--radius-sm)',
              padding: '1rem 1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div>
                <div style={{ fontWeight: 700, color: '#1E3A8A', fontSize: '0.925rem' }}>
                  Have questions about this request?
                </div>
                <div style={{ color: '#1E40AF', fontSize: '0.85rem' }}>
                  Call our Tirupur showroom manager directly at {COMPANY_INFO.phone}
                </div>
              </div>

              <a 
                href={`tel:${COMPANY_INFO.phone}`} 
                className="btn btn-primary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                <Phone size={14} />
                <span>Call Showroom</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
