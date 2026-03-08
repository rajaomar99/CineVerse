import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for handling auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear any stale state
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/users/login', { email, password }),
  signup: (data) => api.post('/users/signup', data),
  logout: () => api.post('/users/logout'),
  getMe: () => api.get('/users/me'),
  checkEmail: (email) => api.get(`/users/check-email/${encodeURIComponent(email)}`),
};

export const moviesAPI = {
  getAll: () => api.get('/movies'),
  getById: (id) => api.get(`/movies/${id}`),
  getTopRated: () => api.get('/movies/top-rated'),
  create: (data) => api.post('/movies', data),
  update: (id, data) => api.put(`/movies/${id}`, data),
  remove: (id) => api.delete(`/movies/${id}`),
};

export const showtimesAPI = {
  getAll: () => api.get('/showtimes'),
  create: (data) => api.post('/showtimes', data),
  update: (id, data) => api.put(`/showtimes/${id}`, data),
  remove: (id) => api.delete(`/showtimes/${id}`),
};

export const seatsAPI = {
  getAvailability: (showId) => api.get(`/seats/seatsavailability/${showId}`),
  getAvailSeatsAndPrice: (showId) => api.get(`/seats/availseatsandprice/${showId}`),
  create: (data) => api.post('/seats', data),
  remove: (id) => api.delete(`/seats/${id}`),
};

export const screensAPI = {
  getAll: () => api.get('/screens'),
  create: (data) => api.post('/screens', data),
  update: (id, data) => api.put(`/screens/${id}`, data),
  remove: (id) => api.delete(`/screens/${id}`),
};

export const bookingsAPI = {
  getAll: () => api.get('/bookings'),
  getMyBookings: (userId) => api.get(`/bookings/mybookings/${userId}`),
  create: (data) => api.post('/bookings/new', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  delete: (id) => api.delete(`/bookings/${id}`),
};

export const reservationsAPI = {
  create: (data) => api.post('/reservations', data),
};

export const reviewsAPI = {
  getByMovieId: (movieId) => api.get(`/reviews/${movieId}`),
  add: (data) => api.post('/reviews/add', data),
  delete: (reviewId) => api.delete(`/reviews/delete/${reviewId}`),
};

export const subscribersAPI = {
  subscribe: (email) => api.post('/subscribers/new', { email }),
  check: (email) => api.get(`/subscribers/${encodeURIComponent(email)}`),
};

export const usersAPI = {
  getAll: () => api.get('/users'),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  updatePassword: (id, currentPassword, newPassword) =>
    api.patch(`/users/${id}/password`, { currentPassword, newPassword }),
};
