import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('gmt_token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err),
);

export const authAPI = {
  register: (data) => API.post('/auth/register/', data),
  login: (data) => API.post('/auth/login/', data),
  logout: () => API.post('/auth/logout/'),
  me: () => API.get('/auth/me/'),
  updateProfile: (data) => API.put('/auth/profile/', data),
  changePassword: (data) => API.post('/auth/change-password/', data),
};

export const paymentsAPI = {
  initiate: (data) => API.post('/payments/initiate/', data),
  confirm: (data) => API.post('/payments/confirm/', data),
  status: (id) => API.get(`/payments/${id}/status/`),
  getAll: () => API.get('/payments/'),
  getReceipt: (id) => API.get(`/payments/${id}/receipt/`),
};

export const bookingAPI = {
  create: (data) => API.post('/bookings/', data),
  getQueue: () => API.get('/bookings/queue/'),
  getAll: () => API.get('/bookings/?user=me'),
  allocateTime: (id, time) =>
    API.patch(`/bookings/${id}/allocate_time/`, { allocated_time: time }),
  statusCheck: (id) => API.get(`/bookings/${id}/status_check/`),
};

export const postsAPI = {
  getAll: () => API.get('/posts/'),
  getById: (id) => API.get(`/posts/${id}/`),
  getByType: (type) => API.get(`/posts/by_type/?type=${type}`),
  create: (data) =>
    API.post('/posts/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const chatAPI = {
  getMessages: (sessionId) => API.get(`/chat/?session_id=${sessionId}`),
  sendMessage: (data) => API.post('/chat/', data),
};

export const liveAPI = {
  getActive: () => API.get('/live/active/'),
  getAll: () => API.get('/live/'),
  create: (data) => API.post('/live/', data),
  start: (id) => API.post(`/live/${id}/start/`),
  end: (id) => API.post(`/live/${id}/end/`),
};

export const servicesAPI = {
  getAll: () => API.get('/services/'),
};

export const ebooksAPI = {
  getAll: () => API.get('/ebooks/'),
  getById: (id) => API.get(`/ebooks/${id}/`),
  create: (formData) =>
    API.post('/ebooks/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) =>
    API.patch(`/ebooks/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => API.delete(`/ebooks/${id}/`),
  purchase: (data) => API.post('/ebooks-purchase/', data),
  downloadUrl: (token) => `http://localhost:8000/api/ebooks/download/${token}/`,
};

export default API;
