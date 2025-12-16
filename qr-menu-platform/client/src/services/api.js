import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');

// Restaurant
export const getRestaurant = () => api.get('/restaurant');
export const createRestaurant = (data) => api.post('/restaurant', data);
export const updateRestaurant = (data) => api.put('/restaurant', data);
export const updateSocialLinks = (data) => api.put('/restaurant/links', data);
export const uploadLogo = (formData) => api.post('/restaurant/logo', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateCustomFieldValues = (data) => api.put('/restaurant/custom-values', data);
export const uploadCustomFile = (formData) => api.post('/restaurant/custom-file', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// Menus
export const getMenus = () => api.get('/menus');
export const uploadMenu = (formData) => api.post('/menus', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateMenu = (id, data) => api.put(`/menus/${id}`, data);
export const deleteMenu = (id) => api.delete(`/menus/${id}`);

// QR Code
export const getQRCode = () => api.get('/qr');
export const regenerateQRCode = () => api.post('/qr/regenerate');

// Public
export const getPublicRestaurant = (slug) => api.get(`/public/${slug}`);
export const recordScan = (slug) => api.post(`/public/${slug}/scan`);

// Custom Fields
export const getCustomFields = () => api.get('/custom-fields');

// Admin
export const getAdminStats = () => api.get('/admin/stats');
export const getAdminRestaurants = (params) => api.get('/admin/restaurants', { params });
export const getAdminRestaurantById = (id) => api.get(`/admin/restaurants/${id}`);
export const updateRestaurantStatus = (id, data) => api.put(`/admin/restaurants/${id}/status`, data);
export const deleteRestaurantAdmin = (id) => api.delete(`/admin/restaurants/${id}`);

// Admin - Custom Fields
export const getAdminCustomFields = () => api.get('/admin/custom-fields');
export const createCustomField = (data) => api.post('/admin/custom-fields', data);
export const updateCustomField = (id, data) => api.put(`/admin/custom-fields/${id}`, data);
export const deleteCustomField = (id) => api.delete(`/admin/custom-fields/${id}`);
export const reorderCustomFields = (data) => api.put('/admin/custom-fields/reorder', data);

export default api;
