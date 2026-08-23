/**
 * API Service for FitZone Gym & Class Booking System
 * Manages communication with Express backend /api/v1/
 */

const API_BASE_URL = 'http://localhost:5000/api/v1';

// Helper to get headers with Bearer token
const getHeaders = () => {
  const token = localStorage.getItem('fitzone_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic response handler
const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({ message: 'Invalid JSON response from server' }));
  if (!response.ok) {
    const errorMsg = data.errors ? data.errors.join(', ') : (data.message || `Request failed with status ${response.status}`);
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const api = {
  // Auth
  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return handleResponse(res);
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Trainers (Task 3 & 4)
  getTrainers: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const url = `${API_BASE_URL}/trainers${query ? `?${query}` : ''}`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  createTrainer: async (trainerData) => {
    const res = await fetch(`${API_BASE_URL}/trainers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(trainerData)
    });
    return handleResponse(res);
  },

  toggleTrainerAvailability: async (trainerId, available) => {
    const res = await fetch(`${API_BASE_URL}/trainers/${trainerId}/availability`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ available })
    });
    return handleResponse(res);
  },

  // Bookings (Task 3 & 5)
  createBooking: async (bookingData) => {
    const res = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(bookingData)
    });
    return handleResponse(res);
  },

  getMyBookings: async () => {
    const res = await fetch(`${API_BASE_URL}/bookings/my`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  updateBookingStatus: async (bookingId, status) => {
    const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    return handleResponse(res);
  },

  getAllBookings: async () => {
    const res = await fetch(`${API_BASE_URL}/bookings/all`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  },

  // Admin
  getAdminStats: async () => {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: getHeaders()
    });
    return handleResponse(res);
  }
};

export default api;
