import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, Package, Calendar, Clock, Bell, History, Settings, 
  LogOut, Plus, Search, Filter, Edit2, Trash2, Check, X, AlertCircle, 
  ExternalLink, Eye, RefreshCw, Send, CheckCircle2, ChevronRight, Upload
} from 'lucide-react';
import { api, getAdminUser, clearAdminAuth } from '../services/api';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const adminUser = getAdminUser();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  // 1. Overview data
  const [recentBookings, setRecentBookings] = useState([]);
  const [upcomingVisits, setUpcomingVisits] = useState([]);

  // 2. Machines State
  const [machinesList, setMachinesList] = useState([]);
  const [machineSearch, setMachineSearch] = useState('');
  const [machineCategory, setMachineCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [editingMachine, setEditingMachine] = useState(null); // null = not editing, {} = new or edit
  const [isNewMachine, setIsNewMachine] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // 3. Bookings State
  const [bookingsList, setBookingsList] = useState([]);
  const [bookingFilterStatus, setBookingFilterStatus] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBookingForAction, setSelectedBookingForAction] = useState(null);
  const [bookingActionData, setBookingActionData] = useState({ status: '', note: '', updateAvailability: true });

  // 4. Appointments State
  const [appointmentsList, setAppointmentsList] = useState([]);
  const [appointmentFilterStatus, setAppointmentFilterStatus] = useState('all');
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [reschedulingAppointment, setReschedulingAppointment] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ newDate: '', newSlot: '', reason: '' });
  const [rescheduleSlots, setRescheduleSlots] = useState([]);

  // 5. Visiting Hours Config State
  const [visitingHours, setVisitingHours] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [newBlockedDate, setNewBlockedDate] = useState({ date: '', reason: '' });

  // 6. Notifications Outbox State
  const [notificationsList, setNotificationsList] = useState([]);

  // 7. Audit Logs State
  const [auditLogsList, setAuditLogsList] = useState([]);

  // 8. Password Change State
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  // Initial load
  useEffect(() => {
    loadOverviewStats();
    loadCategories();
  }, []);

  // Fetch when tab changes
  useEffect(() => {
    setActionMessage({ type: '', text: '' });
    if (activeTab === 'overview') loadOverviewStats();
    if (activeTab === 'machines') loadAdminMachines();
    if (activeTab === 'bookings') loadAdminBookings();
    if (activeTab === 'appointments') loadAdminAppointments();
    if (activeTab === 'schedule') loadScheduleConfig();
    if (activeTab === 'notifications') loadNotifications();
    if (activeTab === 'audit') loadAuditLogs();
  }, [activeTab]);

  const showFeedback = (type, text) => {
    setActionMessage({ type, text });
    setTimeout(() => setActionMessage({ type: '', text: '' }), 4500);
  };

  const handleLogout = () => {
    clearAdminAuth();
    navigate('/admin/login');
  };

  // ==========================================
  // DATA LOADERS
  // ==========================================

  const loadOverviewStats = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboardStats();
      if (res.success) {
        setStats(res.stats);
        setRecentBookings(res.recentBookings || []);
        setUpcomingVisits(res.upcomingVisits || []);
      }
    } catch (err) {
      if (err.message.includes('401') || err.message.includes('Authentication')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await api.getCategories();
      if (res.categories) setCategories(res.categories);
    } catch (err) {
      console.warn('Could not load categories:', err);
    }
  };

  const loadAdminMachines = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (machineSearch.trim()) params.search = machineSearch.trim();
      if (machineCategory !== 'all') params.category = machineCategory;
      const res = await api.getAdminMachines(params);
      if (res.success) setMachinesList(res.machines);
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAdminBookings = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (bookingFilterStatus !== 'all') params.status = bookingFilterStatus;
      if (bookingSearch.trim()) params.search = bookingSearch.trim();
      const res = await api.getAdminBookings(params);
      if (res.success) setBookingsList(res.bookings);
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAdminAppointments = async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (appointmentFilterStatus !== 'all') params.status = appointmentFilterStatus;
      if (appointmentSearch.trim()) params.search = appointmentSearch.trim();
      const res = await api.getAdminAppointments(params);
      if (res.success) setAppointmentsList(res.appointments);
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadScheduleConfig = async () => {
    setLoading(true);
    try {
      const res = await api.getVisitingHours();
      if (res.success) {
        setVisitingHours(res.config || []);
        setBlockedDates(res.blockedDates || []);
      }
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminNotifications({ limit: 100 });
      if (res.success) setNotificationsList(res.notifications);
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getAuditLogs({ limit: 50 });
      if (res.success) setAuditLogsList(res.logs);
    } catch (err) {
      showFeedback('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // MACHINE ACTIONS
  // ==========================================

  const handleOpenAddMachine = () => {
    setIsNewMachine(true);
    setEditingMachine({
      name: '',
      model_no: '',
      category_id: categories[0]?.id || 'sewing-machines',
      description: '',
      detailed_description: '',
      manufacturer: 'Naresh Syndicate Certified',
      price: '',
      price_display: 'Contact for Price',
      availability: 'Available',
      inventory_count: 1,
      is_featured: 0,
      is_published: 1,
      images: ['/assets/products/singer-machine.jpg'],
      specs: [
        { spec_title: 'Motor Type', spec_value: 'Direct Drive Servo' },
        { spec_title: 'Speed (RPM)', spec_value: '5000 RPM' }
      ]
    });
  };

  const handleOpenEditMachine = async (m) => {
    try {
      const detail = await api.getAdminMachineDetail(m.id);
      if (detail.success && detail.machine) {
        setIsNewMachine(false);
        setEditingMachine({
          ...detail.machine,
          images: detail.machine.images.map(img => img.image_url),
          specs: detail.machine.specs.map(s => ({ spec_title: s.spec_title, spec_value: s.spec_value }))
        });
      }
    } catch (err) {
      showFeedback('error', 'Failed to load full machine detail: ' + err.message);
    }
  };

  const handleSaveMachine = async (e) => {
    e.preventDefault();
    if (!editingMachine.name.trim()) {
      alert('Machine name is required.');
      return;
    }

    try {
      if (isNewMachine) {
        await api.createMachine(editingMachine);
        showFeedback('success', `Created machine ${editingMachine.name}`);
      } else {
        await api.updateMachine(editingMachine.id, editingMachine);
        showFeedback('success', `Updated machine ${editingMachine.name}`);
      }
      setEditingMachine(null);
      loadAdminMachines();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  const handleDeleteMachine = async (m) => {
    if (!window.confirm(`Are you sure you want to retire "${m.name}"? It will be archived and removed from the public catalogue while preserving past booking logs.`)) {
      return;
    }
    try {
      await api.deleteMachine(m.id);
      showFeedback('success', `Machine ${m.name} retired successfully.`);
      loadAdminMachines();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  const handleImageFilesUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploadingImages(true);
    const fd = new FormData();
    files.forEach(f => fd.append('images', f));

    try {
      const res = await api.uploadMachineImages(fd);
      if (res.success && res.uploadedUrls) {
        setEditingMachine(prev => ({
          ...prev,
          images: [...(prev.images || []), ...res.uploadedUrls]
        }));
        showFeedback('success', `Uploaded ${res.uploadedUrls.length} image(s)`);
      }
    } catch (err) {
      showFeedback('error', 'Image upload failed: ' + err.message);
    } finally {
      setUploadingImages(false);
    }
  };

  // ==========================================
  // BOOKINGS ACTIONS
  // ==========================================

  const handleUpdateBookingStatus = async (e) => {
    e.preventDefault();
    if (!selectedBookingForAction) return;

    try {
      await api.updateBookingStatus(selectedBookingForAction.id, {
        status: bookingActionData.status,
        internalNote: bookingActionData.note,
        updateMachineAvailability: bookingActionData.updateAvailability
      });
      showFeedback('success', `Booking ${selectedBookingForAction.reference_no} status changed to ${bookingActionData.status}`);
      setSelectedBookingForAction(null);
      loadAdminBookings();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  // ==========================================
  // APPOINTMENTS ACTIONS
  // ==========================================

  const handleUpdateAppointmentStatus = async (appId, status, note = '') => {
    try {
      await api.updateAppointmentStatus(appId, { status, internalNote: note });
      showFeedback('success', `Appointment status updated to ${status}`);
      loadAdminAppointments();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  const handleStartReschedule = async (app) => {
    setReschedulingAppointment(app);
    setRescheduleData({ newDate: app.visit_date, newSlot: app.time_slot, reason: '' });

    // Fetch slots for this date
    try {
      const res = await api.getAvailableSlots(app.visit_date);
      setRescheduleSlots(res.slots || []);
    } catch {
      setRescheduleSlots([]);
    }
  };

  const handleRescheduleDateChange = async (newDate) => {
    setRescheduleData(prev => ({ ...prev, newDate, newSlot: '' }));
    try {
      const res = await api.getAvailableSlots(newDate);
      setRescheduleSlots(res.slots || []);
    } catch {
      setRescheduleSlots([]);
    }
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!reschedulingAppointment || !rescheduleData.newDate || !rescheduleData.newSlot) return;

    try {
      await api.rescheduleAppointment(reschedulingAppointment.id, {
        newDate: rescheduleData.newDate,
        newTimeSlot: rescheduleData.newSlot,
        reason: rescheduleData.reason
      });
      showFeedback('success', `Appointment rescheduled to ${rescheduleData.newDate} at ${rescheduleData.newSlot}`);
      setReschedulingAppointment(null);
      loadAdminAppointments();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  // ==========================================
  // VISITING HOURS CONFIG
  // ==========================================

  const handleSaveVisitingHours = async (day) => {
    try {
      await api.updateVisitingHours(day.day_of_week, {
        isOpen: day.is_open,
        openTime: day.open_time,
        closeTime: day.close_time,
        slotDurationMins: day.slot_duration_mins,
        maxCapacityPerSlot: day.max_capacity_per_slot
      });
      showFeedback('success', `Updated hours for ${day.day_name}`);
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  const handleAddBlockedDate = async (e) => {
    e.preventDefault();
    if (!newBlockedDate.date) return;

    try {
      await api.addBlockedDate({ blockedDate: newBlockedDate.date, reason: newBlockedDate.reason });
      setNewBlockedDate({ date: '', reason: '' });
      showFeedback('success', 'Blackout date registered.');
      loadScheduleConfig();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  const handleRemoveBlockedDate = async (id) => {
    try {
      await api.removeBlockedDate(id);
      showFeedback('success', 'Blackout date removed.');
      loadScheduleConfig();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  // ==========================================
  // NOTIFICATION RETRY
  // ==========================================

  const handleRetryNotification = async (id) => {
    try {
      await api.retryNotification(id);
      showFeedback('success', 'Notification retry dispatched.');
      loadNotifications();
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  // ==========================================
  // PASSWORD CHANGE
  // ==========================================

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      showFeedback('error', 'New passwords do not match.');
      return;
    }
    if (passData.newPassword.length < 8) {
      showFeedback('error', 'New password must be at least 8 characters long.');
      return;
    }

    try {
      await api.adminChangePassword(passData.currentPassword, passData.newPassword);
      showFeedback('success', 'Admin password updated successfully.');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showFeedback('error', err.message);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Sidebar Navigation */}
      <aside style={{
        width: '260px',
        backgroundColor: 'var(--primary-navy)',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        {/* Brand Header */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-gold)', letterSpacing: '0.05em' }}>
            NARESH SYNDICATE
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.2rem' }}>
            Operations & Machinery Portal
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ padding: '1rem 0.75rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'machines', label: 'Machine Inventory', icon: Package },
            { id: 'bookings', label: 'Machine Bookings', icon: Clock, count: stats?.pendingBookings },
            { id: 'appointments', label: 'Showroom Visits', icon: Calendar, count: stats?.pendingAppointments },
            { id: 'schedule', label: 'Visiting Hours Config', icon: Settings },
            { id: 'notifications', label: 'Notifications Outbox', icon: Bell },
            { id: 'audit', label: 'System Audit Logs', icon: History }
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#CBD5E1',
                  border: 'none',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.2s ease'
                }}
              >
                <Icon size={18} color={isActive ? 'var(--accent-gold)' : '#94A3B8'} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.count > 0 && (
                  <span style={{
                    backgroundColor: '#EF4444',
                    color: '#FFFFFF',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    borderRadius: '10px',
                    padding: '0.1rem 0.5rem'
                  }}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Footer & Logout */}
        <div style={{ padding: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FFFFFF' }}>
                {adminUser?.name || 'Administrator'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                {adminUser?.username || 'admin'} ({adminUser?.role || 'admin'})
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: 'none',
                color: '#F87171',
                padding: '0.4rem',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer'
              }}
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>

          <Link
            to="/"
            target="_blank"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: '#93C5FD',
              fontSize: '0.8rem',
              textDecoration: 'none'
            }}
          >
            <ExternalLink size={13} />
            <span>View Public Website</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
        {/* Top Notification Banner */}
        {actionMessage.text && (
          <div style={{
            backgroundColor: actionMessage.type === 'error' ? '#FEE2E2' : '#DCFCE7',
            color: actionMessage.type === 'error' ? '#B91C1C' : '#15803D',
            border: `1px solid ${actionMessage.type === 'error' ? '#FCA5A5' : '#86EFAC'}`,
            borderRadius: 'var(--radius-sm)',
            padding: '0.85rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontSize: '0.9rem'
          }}>
            {actionMessage.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
              <div>
                <h1 style={{ fontSize: '1.85rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  Operations Overview
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Real-time inventory levels, pending booking requests, and showroom visit appointments.
                </p>
              </div>

              <button className="btn btn-secondary" onClick={loadOverviewStats} style={{ padding: '0.5rem 0.85rem' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Stat Cards Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
              marginBottom: '2.5rem'
            }}>
              {[
                { label: 'Active Machines', val: stats?.totalMachines ?? 0, bg: '#F8FAFC', border: '#E2E8F0', color: 'var(--primary-navy)' },
                { label: 'Available in Stock', val: stats?.availableMachines ?? 0, bg: '#F0FDF4', border: '#BBF7D0', color: '#16A34A' },
                { label: 'Reserved Units', val: stats?.reservedMachines ?? 0, bg: '#FEFCE8', border: '#FEF08A', color: '#CA8A04' },
                { label: 'Unavailable Units', val: stats?.unavailableMachines ?? 0, bg: '#FEF2F2', border: '#FECACA', color: '#DC2626' },
                { label: 'Pending Bookings', val: stats?.pendingBookings ?? 0, bg: '#EFF6FF', border: '#BFDBFE', color: '#2563EB' },
                { label: 'Confirmed Bookings', val: stats?.confirmedBookings ?? 0, bg: '#ECFDF5', border: '#A7F3D0', color: '#059669' },
                { label: 'Pending Showroom Visits', val: stats?.pendingAppointments ?? 0, bg: '#FAF5FF', border: '#E9D5FF', color: '#9333EA' },
                { label: 'Upcoming Approved Visits', val: stats?.upcomingApprovedAppointments ?? 0, bg: '#F0FDF4', border: '#86EFAC', color: '#15803D' }
              ].map((c, i) => (
                <div key={i} style={{
                  backgroundColor: c.bg,
                  border: `1px solid ${c.border}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '1.25rem',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: c.color, marginTop: '0.35rem' }}>
                    {c.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Tables Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '2rem' }}>
              {/* Recent Bookings */}
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)' }}>Recent Machine Bookings</h3>
                  <button className="category-link" onClick={() => setActiveTab('bookings')}>
                    View All <ChevronRight size={14} />
                  </button>
                </div>

                {recentBookings.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-medium)', textAlign: 'left', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '0.5rem' }}>Ref #</th>
                          <th style={{ padding: '0.5rem' }}>Machine</th>
                          <th style={{ padding: '0.5rem' }}>Customer</th>
                          <th style={{ padding: '0.5rem' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentBookings.map(b => (
                          <tr key={b.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '0.65rem 0.5rem', fontFamily: 'monospace', fontWeight: 700 }}>{b.reference_no}</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>{b.machine_name}</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>{b.customer_name} ({b.customer_phone})</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>
                              <span className={`status-badge status-${b.status.toLowerCase()}`}>{b.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No booking requests yet.</p>
                )}
              </div>

              {/* Upcoming Visits */}
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)' }}>Upcoming Showroom Visits</h3>
                  <button className="category-link" onClick={() => setActiveTab('appointments')}>
                    View All <ChevronRight size={14} />
                  </button>
                </div>

                {upcomingVisits.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-medium)', textAlign: 'left', color: 'var(--text-muted)' }}>
                          <th style={{ padding: '0.5rem' }}>Date & Slot</th>
                          <th style={{ padding: '0.5rem' }}>Customer</th>
                          <th style={{ padding: '0.5rem' }}>Machine</th>
                          <th style={{ padding: '0.5rem' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {upcomingVisits.map(v => (
                          <tr key={v.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                            <td style={{ padding: '0.65rem 0.5rem', fontWeight: 600 }}>{v.visit_date} ({v.time_slot})</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>{v.customer_name}</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>{v.machine_name}</td>
                            <td style={{ padding: '0.65rem 0.5rem' }}>
                              <span className={`status-badge status-${v.status.toLowerCase()}`}>{v.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No upcoming showroom visits.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MACHINE INVENTORY MANAGEMENT */}
        {activeTab === 'machines' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  Machinery Inventory
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Add, update, or retire industrial sewing and finishing machines.
                </p>
              </div>

              <button className="btn btn-primary" onClick={handleOpenAddMachine}>
                <Plus size={16} />
                <span>Add Machine</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search machines..."
                  value={machineSearch}
                  onChange={(e) => setMachineSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadAdminMachines()}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
                />
              </div>

              <select
                value={machineCategory}
                onChange={(e) => { setMachineCategory(e.target.value); }}
                style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
              >
                <option value="all">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <button className="btn btn-secondary" onClick={loadAdminMachines} style={{ padding: '0.6rem 1rem' }}>
                Filter
              </button>
            </div>

            {/* Machines Table */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-medium)', color: 'var(--primary-navy)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Machine</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Model #</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Pricing</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Availability</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Published</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {machinesList.map(m => (
                    <tr key={m.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img 
                          src={m.primary_image || '/assets/products/singer-machine.jpg'} 
                          alt={m.name} 
                          style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }} 
                          onError={(e) => { e.target.src = '/assets/products/singer-machine.jpg'; }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--primary-navy)' }}>{m.name}</div>
                          {m.is_featured === 1 && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--accent-gold)', fontWeight: 700 }}>★ Featured</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{m.category_name}</td>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace' }}>{m.model_no || m.id}</td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{m.price_display || (m.price ? `₹${m.price}` : 'Quotation')}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`status-badge status-${(m.availability || '').toLowerCase()}`}>{m.availability}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {m.is_published ? (
                          <span style={{ color: '#16A34A', fontWeight: 600 }}>Live</span>
                        ) : (
                          <span style={{ color: '#94A3B8' }}>Draft</span>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                            onClick={() => handleOpenEditMachine(m)}
                            title="Edit Machine"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem', color: '#DC2626' }}
                            onClick={() => handleDeleteMachine(m)}
                            title="Retire Machine"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal: Add or Edit Machine */}
            {editingMachine && (
              <div className="modal-overlay" onClick={() => setEditingMachine(null)} style={{ zIndex: 9999 }}>
                <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px', maxHeight: '90vh', overflowY: 'auto' }}>
                  <button className="modal-close-btn" onClick={() => setEditingMachine(null)}><X size={20} /></button>
                  <h2 style={{ fontSize: '1.4rem', color: 'var(--primary-navy)', marginBottom: '1.25rem' }}>
                    {isNewMachine ? 'Add New Garment Machine' : `Edit: ${editingMachine.name}`}
                  </h2>

                  <form onSubmit={handleSaveMachine}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="contact-quick-field">
                        <label>Machine Name *</label>
                        <input
                          type="text"
                          required
                          value={editingMachine.name}
                          onChange={(e) => setEditingMachine({ ...editingMachine, name: e.target.value })}
                        />
                      </div>

                      <div className="contact-quick-field">
                        <label>Model Number</label>
                        <input
                          type="text"
                          value={editingMachine.model_no || ''}
                          onChange={(e) => setEditingMachine({ ...editingMachine, model_no: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="contact-quick-field">
                        <label>Category *</label>
                        <select
                          value={editingMachine.category_id}
                          onChange={(e) => setEditingMachine({ ...editingMachine, category_id: e.target.value })}
                        >
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>

                      <div className="contact-quick-field">
                        <label>Manufacturer / Origin</label>
                        <input
                          type="text"
                          value={editingMachine.manufacturer || ''}
                          onChange={(e) => setEditingMachine({ ...editingMachine, manufacturer: e.target.value })}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div className="contact-quick-field">
                        <label>Availability</label>
                        <select
                          value={editingMachine.availability}
                          onChange={(e) => setEditingMachine({ ...editingMachine, availability: e.target.value })}
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Unavailable">Unavailable</option>
                        </select>
                      </div>

                      <div className="contact-quick-field">
                        <label>Stock Count</label>
                        <input
                          type="number"
                          min="0"
                          value={editingMachine.inventory_count || 1}
                          onChange={(e) => setEditingMachine({ ...editingMachine, inventory_count: e.target.value })}
                        />
                      </div>

                      <div className="contact-quick-field">
                        <label>Price Display Label</label>
                        <input
                          type="text"
                          placeholder="Contact for Price"
                          value={editingMachine.price_display || ''}
                          onChange={(e) => setEditingMachine({ ...editingMachine, price_display: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>Short Description</label>
                      <textarea
                        rows={2}
                        value={editingMachine.description || ''}
                        onChange={(e) => setEditingMachine({ ...editingMachine, description: e.target.value })}
                      />
                    </div>

                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>Detailed Technical Description</label>
                      <textarea
                        rows={3}
                        value={editingMachine.detailed_description || ''}
                        onChange={(e) => setEditingMachine({ ...editingMachine, detailed_description: e.target.value })}
                      />
                    </div>

                    {/* Image Upload Strip */}
                    <div style={{ marginBottom: '1.25rem', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                      <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                        Machine Images
                      </label>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageFilesUpload}
                        style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}
                      />
                      {uploadingImages && <div style={{ fontSize: '0.8rem', color: 'var(--accent-gold)' }}>Uploading images...</div>}

                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                        {editingMachine.images?.map((url, idx) => (
                          <div key={idx} style={{ position: 'relative', width: '64px', height: '64px' }}>
                            <img src={url} alt={`img-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMachine(prev => ({
                                  ...prev,
                                  images: prev.images.filter((_, i) => i !== idx)
                                }));
                              }}
                              style={{ position: 'absolute', top: -4, right: -4, background: '#EF4444', color: '#FFF', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '10px', cursor: 'pointer' }}
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Published & Featured checkboxes */}
                    <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(editingMachine.is_published)}
                          onChange={(e) => setEditingMachine({ ...editingMachine, is_published: e.target.checked ? 1 : 0 })}
                        />
                        <span>Publish to Catalogue</span>
                      </label>

                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(editingMachine.is_featured)}
                          onChange={(e) => setEditingMachine({ ...editingMachine, is_featured: e.target.checked ? 1 : 0 })}
                        />
                        <span>Feature on Homepage</span>
                      </label>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setEditingMachine(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save Machine
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BOOKINGS MANAGEMENT */}
        {activeTab === 'bookings' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  Customer Machine Bookings
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Review and approve commercial machine reservations submitted by customers.
                </p>
              </div>

              <button className="btn btn-secondary" onClick={loadAdminBookings} style={{ padding: '0.5rem 0.85rem' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search by ref, customer, phone..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadAdminBookings()}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
                />
              </div>

              <select
                value={bookingFilterStatus}
                onChange={(e) => { setBookingFilterStatus(e.target.value); }}
                style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>

              <button className="btn btn-secondary" onClick={loadAdminBookings} style={{ padding: '0.6rem 1rem' }}>
                Filter
              </button>
            </div>

            {/* Bookings Table */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-medium)', color: 'var(--primary-navy)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Ref #</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Machine</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Customer & Contact</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Qty</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Date Requested</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsList.map(b => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700 }}>{b.reference_no}</td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{b.machine_name}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div>{b.customer_name} {b.company_name && `(${b.company_name})`}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.customer_phone} {b.customer_email && `| ${b.customer_email}`}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>{b.quantity}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{b.preferred_date || 'Earliest'}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`status-badge status-${b.status.toLowerCase()}`}>{b.status}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                          onClick={() => {
                            setSelectedBookingForAction(b);
                            setBookingActionData({ status: b.status, note: '', updateAvailability: true });
                          }}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal: Update Booking Status */}
            {selectedBookingForAction && (
              <div className="modal-overlay" onClick={() => setSelectedBookingForAction(null)} style={{ zIndex: 9999 }}>
                <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
                  <button className="modal-close-btn" onClick={() => setSelectedBookingForAction(null)}><X size={20} /></button>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
                    Manage Booking {selectedBookingForAction.reference_no}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    Customer: <strong>{selectedBookingForAction.customer_name}</strong> | Machine: <strong>{selectedBookingForAction.machine_name}</strong>
                  </p>

                  <form onSubmit={handleUpdateBookingStatus}>
                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>Update Status</label>
                      <select
                        value={bookingActionData.status}
                        onChange={(e) => setBookingActionData({ ...bookingActionData, status: e.target.value })}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>Internal Note & Customer Update Note</label>
                      <textarea
                        rows={3}
                        placeholder="Provide reason or logistics details..."
                        value={bookingActionData.note}
                        onChange={(e) => setBookingActionData({ ...bookingActionData, note: e.target.value })}
                      />
                    </div>

                    {(bookingActionData.status === 'Approved' || bookingActionData.status === 'Confirmed') && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={bookingActionData.updateAvailability}
                          onChange={(e) => setBookingActionData({ ...bookingActionData, updateAvailability: e.target.checked })}
                        />
                        <span>Automatically mark machine as 'Reserved' in live catalogue</span>
                      </label>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setSelectedBookingForAction(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save Status & Notify Customer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SHOWROOM VISITS MANAGEMENT */}
        {activeTab === 'appointments' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  Showroom Inspection Appointments
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Review visitor requests, approve available time slots, or suggest alternative visit dates.
                </p>
              </div>

              <button className="btn btn-secondary" onClick={loadAdminAppointments} style={{ padding: '0.5rem 0.85rem' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search by ref, visitor, phone..."
                  value={appointmentSearch}
                  onChange={(e) => setAppointmentSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadAdminAppointments()}
                  style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
                />
              </div>

              <select
                value={appointmentFilterStatus}
                onChange={(e) => { setAppointmentFilterStatus(e.target.value); }}
                style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)', fontSize: '0.875rem' }}
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rescheduled">Rescheduled</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>

              <button className="btn btn-secondary" onClick={loadAdminAppointments} style={{ padding: '0.6rem 1rem' }}>
                Filter
              </button>
            </div>

            {/* Appointments Table */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-medium)', color: 'var(--primary-navy)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Ref #</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Visit Date & Slot</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Visitor Details</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Machine To Test</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointmentsList.map(a => (
                    <tr key={a.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700 }}>{a.reference_no}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: 600 }}>{a.visit_date}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)' }}>{a.time_slot}</div>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div>{a.customer_name} {a.company_name && `(${a.company_name})`}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.customer_phone}</div>
                        {a.attachment_path && (
                          <a href={a.attachment_path} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: '#2563EB', textDecoration: 'underline' }}>
                            View Attachment
                          </a>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>{a.machine_name}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`status-badge status-${a.status.toLowerCase()}`}>{a.status}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          {a.status === 'Pending' && (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                              onClick={() => handleUpdateAppointmentStatus(a.id, 'Approved', 'Appointment slot approved by showroom supervisor.')}
                            >
                              Approve
                            </button>
                          )}
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                            onClick={() => handleStartReschedule(a)}
                          >
                            Reschedule
                          </button>
                          {a.status !== 'Rejected' && a.status !== 'Cancelled' && (
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', color: '#DC2626' }}
                              onClick={() => handleUpdateAppointmentStatus(a.id, 'Rejected', 'Requested slot cannot be accommodated.')}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal: Reschedule Appointment */}
            {reschedulingAppointment && (
              <div className="modal-overlay" onClick={() => setReschedulingAppointment(null)} style={{ zIndex: 9999 }}>
                <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
                  <button className="modal-close-btn" onClick={() => setReschedulingAppointment(null)}><X size={20} /></button>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
                    Reschedule Appointment {reschedulingAppointment.reference_no}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    Current Slot: <strong>{reschedulingAppointment.visit_date}</strong> at <strong>{reschedulingAppointment.time_slot}</strong>
                  </p>

                  <form onSubmit={handleConfirmReschedule}>
                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>New Proposed Date *</label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={rescheduleData.newDate}
                        onChange={(e) => handleRescheduleDateChange(e.target.value)}
                      />
                    </div>

                    <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                      <label>New Time Slot *</label>
                      <select
                        required
                        value={rescheduleData.newSlot}
                        onChange={(e) => setRescheduleData({ ...rescheduleData, newSlot: e.target.value })}
                      >
                        <option value="">Select an available slot...</option>
                        {rescheduleSlots.map(s => (
                          <option key={s.slot} value={s.slot} disabled={!s.available}>
                            {s.slot} {s.available ? `(${s.remainingCapacity} slots left)` : '(Full)'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="contact-quick-field" style={{ marginBottom: '1.25rem' }}>
                      <label>Reason for Rescheduling</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Engineer on scheduled line maintenance on original date..."
                        value={rescheduleData.reason}
                        onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setReschedulingAppointment(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Confirm & Notify Customer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: VISITING HOURS & BLACKOUT CONFIG */}
        {activeTab === 'schedule' && (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                Visiting Hours & Showroom Capacity
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Set working days, daily visiting hours, slot duration, and blackout holiday dates.
              </p>
            </div>

            {/* Weekly Schedule */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>Weekly Schedule Configuration</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {visitingHours.map(d => (
                  <div key={d.day_of_week} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--bg-light)',
                    borderRadius: 'var(--radius-sm)',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{ width: '110px', fontWeight: 600, color: 'var(--primary-navy)' }}>
                      {d.day_name}
                    </div>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', minWidth: '85px' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(d.is_open)}
                        onChange={(e) => {
                          setVisitingHours(prev => prev.map(item => item.day_of_week === d.day_of_week ? { ...item, is_open: e.target.checked ? 1 : 0 } : item));
                        }}
                      />
                      <span>{d.is_open ? 'Open' : 'Closed'}</span>
                    </label>

                    {d.is_open ? (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>From:</span>
                          <input
                            type="time"
                            value={d.open_time}
                            onChange={(e) => {
                              setVisitingHours(prev => prev.map(item => item.day_of_week === d.day_of_week ? { ...item, open_time: e.target.value } : item));
                            }}
                            style={{ padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-medium)' }}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>To:</span>
                          <input
                            type="time"
                            value={d.close_time}
                            onChange={(e) => {
                              setVisitingHours(prev => prev.map(item => item.day_of_week === d.day_of_week ? { ...item, close_time: e.target.value } : item));
                            }}
                            style={{ padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-medium)' }}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Capacity/Slot:</span>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={d.max_capacity_per_slot || 2}
                            onChange={(e) => {
                              setVisitingHours(prev => prev.map(item => item.day_of_week === d.day_of_week ? { ...item, max_capacity_per_slot: e.target.value } : item));
                            }}
                            style={{ width: '60px', padding: '0.35rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-medium)' }}
                          />
                        </div>
                      </>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Showroom closed</span>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleSaveVisitingHours(d)}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', marginLeft: 'auto' }}
                    >
                      Save
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Blackout Dates / Holidays */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '1rem' }}>Showroom Blackout Dates / Holidays</h3>

              <form onSubmit={handleAddBlockedDate} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={newBlockedDate.date}
                  onChange={(e) => setNewBlockedDate({ ...newBlockedDate, date: e.target.value })}
                  style={{ padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)' }}
                />

                <input
                  type="text"
                  placeholder="Reason (e.g., Deepavali / Factory Audit)"
                  value={newBlockedDate.reason}
                  onChange={(e) => setNewBlockedDate({ ...newBlockedDate, reason: e.target.value })}
                  style={{ flex: 1, minWidth: '220px', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)' }}
                />

                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
                  <Plus size={16} />
                  <span>Block Date</span>
                </button>
              </form>

              {blockedDates.length > 0 ? (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {blockedDates.map(b => (
                    <div key={b.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.5rem 0.85rem',
                      backgroundColor: '#FEE2E2',
                      border: '1px solid #FCA5A5',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ fontWeight: 600, color: '#B91C1C' }}>{b.blocked_date}</span>
                      <span style={{ color: '#7F1D1D' }}>({b.reason})</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlockedDate(b.id)}
                        style={{ background: 'none', border: 'none', color: '#B91C1C', cursor: 'pointer', padding: 0 }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No blackout dates registered.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: NOTIFICATIONS OUTBOX */}
        {activeTab === 'notifications' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  Notifications Outbox & Delivery Logs
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Auditable history of customer & owner email and WhatsApp notification dispatches.
                </p>
              </div>

              <button className="btn btn-secondary" onClick={loadNotifications} style={{ padding: '0.5rem 0.85rem' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-medium)', color: 'var(--primary-navy)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Channel</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Recipient</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Subject / Content</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Ref #</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Sent At</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {notificationsList.map(n => (
                    <tr key={n.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, textTransform: 'uppercase' }}>{n.channel}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{n.recipient}</td>
                      <td style={{ padding: '0.75rem 1rem', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {n.subject || n.body}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace' }}>{n.reference_no || '-'}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`status-badge ${n.status === 'SENT' ? 'status-approved' : 'status-rejected'}`}>
                          {n.status}
                        </span>
                        {n.error_message && (
                          <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.2rem' }}>{n.error_message}</div>
                        )}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                        {new Date(n.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        {n.status === 'FAILED' && (
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                            onClick={() => handleRetryNotification(n.id)}
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 7: AUDIT LOGS */}
        {activeTab === 'audit' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-navy)', marginBottom: '0.2rem' }}>
                  System Audit Logs
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  Permanent trace of administrative operations, status changes, and logins.
                </p>
              </div>

              <button className="btn btn-secondary" onClick={loadAuditLogs} style={{ padding: '0.5rem 0.85rem' }}>
                <RefreshCw size={15} />
                <span>Refresh</span>
              </button>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-medium)', color: 'var(--primary-navy)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Timestamp</th>
                    <th style={{ padding: '0.75rem 1rem' }}>User</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Action</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Target</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogsList.map(a => (
                    <tr key={a.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                        {new Date(a.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{a.username}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary-navy)' }}>{a.action}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {a.entity_type} {a.entity_id && `(#${a.entity_id})`}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {a.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Change Admin Password Card */}
            <div style={{ marginTop: '2.5rem', backgroundColor: '#FFFFFF', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.5rem', maxWidth: '480px' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-navy)', marginBottom: '0.5rem' }}>
                Change Administrator Password
              </h3>
              <form onSubmit={handleChangePassword}>
                <div className="contact-quick-field" style={{ marginBottom: '0.75rem' }}>
                  <label>Current Password</label>
                  <input
                    type="password"
                    required
                    value={passData.currentPassword}
                    onChange={(e) => setPassData({ ...passData, currentPassword: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field" style={{ marginBottom: '0.75rem' }}>
                  <label>New Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    value={passData.newPassword}
                    onChange={(e) => setPassData({ ...passData, newPassword: e.target.value })}
                  />
                </div>

                <div className="contact-quick-field" style={{ marginBottom: '1rem' }}>
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={passData.confirmPassword}
                    onChange={(e) => setPassData({ ...passData, confirmPassword: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>
                  Update Admin Password
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
