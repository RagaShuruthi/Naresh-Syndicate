// Centralized API client for Naresh & Naresh Syndicate Platform

const API_BASE = '/api';

// Retrieve stored admin JWT token
export function getAdminToken() {
  return localStorage.getItem('ns_admin_token') || null;
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('ns_admin_token', token);
  } else {
    localStorage.removeItem('ns_admin_token');
  }
}

export function getAdminUser() {
  const userStr = localStorage.getItem('ns_admin_user');
  try {
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
}

export function setAdminUser(user) {
  if (user) {
    localStorage.setItem('ns_admin_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('ns_admin_user');
  }
}

export function clearAdminAuth() {
  localStorage.removeItem('ns_admin_token');
  localStorage.removeItem('ns_admin_user');
}

// Generic fetch wrapper with JSON handling and token injection
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = { ...options.headers };

  const token = getAdminToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is not FormData, default to application/json
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: `Failed to parse response (${response.status})`
    }));

    if (!response.ok) {
      if (response.status === 401 && endpoint.startsWith('/admin')) {
        clearAdminAuth();
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, err.message);
    throw err;
  }
}

// ==========================================
// PUBLIC API METHODS
// ==========================================

export const api = {
  // Machine Catalogue
  getMachines: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/machines${query ? `?${query}` : ''}`);
  },

  getMachineDetail: (slugOrId) => {
    return request(`/machines/${encodeURIComponent(slugOrId)}`);
  },

  getCategories: () => {
    return request('/categories');
  },

  // Machine Booking
  submitBooking: (bookingData) => {
    return request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  },

  trackBooking: (referenceNo) => {
    return request(`/bookings/track/${encodeURIComponent(referenceNo)}`);
  },

  // Showroom Appointments
  getAvailableSlots: (date) => {
    return request(`/appointments/available-slots?date=${encodeURIComponent(date)}`);
  },

  submitAppointment: (formData) => {
    // Accepts FormData for attachment file upload
    return request('/appointments', {
      method: 'POST',
      body: formData
    });
  },

  trackAppointment: (referenceNo) => {
    return request(`/appointments/track/${encodeURIComponent(referenceNo)}`);
  },

  // Customer Machinery Enquiries
  submitEnquiry: (enquiryData) => {
    return request('/enquiries', {
      method: 'POST',
      body: JSON.stringify(enquiryData)
    });
  },

  trackEnquiry: (referenceNo) => {
    return request(`/enquiries/track/${encodeURIComponent(referenceNo)}`);
  },

  // ==========================================
  // ADMIN AUTHENTICATION
  // ==========================================

  adminLogin: (username, password) => {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  adminGetMe: () => {
    return request('/auth/me');
  },

  adminChangePassword: (currentPassword, newPassword) => {
    return request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  },

  // ==========================================
  // ADMIN DASHBOARD & CRUD
  // ==========================================

  getDashboardStats: () => {
    return request('/admin/dashboard');
  },

  // Admin Machines
  getAdminMachines: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/machines${query ? `?${query}` : ''}`);
  },

  getAdminMachineDetail: (id) => {
    return request(`/admin/machines/${encodeURIComponent(id)}`);
  },

  createMachine: (machineData) => {
    return request('/admin/machines', {
      method: 'POST',
      body: JSON.stringify(machineData)
    });
  },

  updateMachine: (id, machineData) => {
    return request(`/admin/machines/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(machineData)
    });
  },

  deleteMachine: (id) => {
    return request(`/admin/machines/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  uploadMachineImages: (formData) => {
    return request('/admin/machines/upload-images', {
      method: 'POST',
      body: formData
    });
  },

  // Admin Bookings
  getAdminBookings: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/bookings${query ? `?${query}` : ''}`);
  },

  getAdminBookingDetail: (id) => {
    return request(`/admin/bookings/${encodeURIComponent(id)}`);
  },

  updateBookingStatus: (id, statusData) => {
    return request(`/admin/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData)
    });
  },

  // Admin Appointments
  getAdminAppointments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/appointments${query ? `?${query}` : ''}`);
  },

  getAdminAppointmentDetail: (id) => {
    return request(`/admin/appointments/${encodeURIComponent(id)}`);
  },

  updateAppointmentStatus: (id, statusData) => {
    return request(`/admin/appointments/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData)
    });
  },

  rescheduleAppointment: (id, rescheduleData) => {
    return request(`/admin/appointments/${encodeURIComponent(id)}/reschedule`, {
      method: 'POST',
      body: JSON.stringify(rescheduleData)
    });
  },

  // Showroom Visiting Hours & Blackout
  getVisitingHours: () => {
    return request('/admin/visiting-hours');
  },

  updateVisitingHours: (dayOfWeek, data) => {
    return request(`/admin/visiting-hours/${dayOfWeek}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  addBlockedDate: (data) => {
    return request('/admin/blocked-dates', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  removeBlockedDate: (id) => {
    return request(`/admin/blocked-dates/${id}`, {
      method: 'DELETE'
    });
  },

  // Notifications
  getAdminNotifications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/notifications${query ? `?${query}` : ''}`);
  },

  retryNotification: (id) => {
    return request(`/admin/notifications/${id}/retry`, {
      method: 'POST'
    });
  },

  // Audit Logs
  getAuditLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/audit-logs${query ? `?${query}` : ''}`);
  }
};
