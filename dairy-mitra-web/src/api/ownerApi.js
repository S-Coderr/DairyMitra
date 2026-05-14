import api from './axiosInstance';

export const ownerApi = {
  getDashboardStats: () => api.get('/owner/stats'),
  getProfile: () => api.get('/owner/profile'),
  updateProfile: (data) => api.put('/owner/profile', data),
  searchFarmers: (query) => api.get(`/owner/farmers/search?q=${query}`),
  addMilkCollection: (data) => api.post('/owner/milk-collections', data),
  getPendingFarmers: () => api.get('/owner/pending-farmers'),
  approveFarmer: (id, data) => api.post(`/owner/approve-farmer/${id}`, data),
  rejectFarmer: (id, data) => api.post(`/owner/reject-farmer/${id}`, data),
  getFarmers: (params) => api.get('/owner/farmers', { params }),
  getFarmerProfile: (id) => api.get(`/owner/farmers/${id}/profile`),
  addFarmerPayment: (data) => api.post('/owner/farmer-payments', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getFarmerPayments: () => api.get('/owner/farmer-payments'),
  getReports: (params) => api.get('/owner/milk-collections', { params }),
  getNotifications: () => api.get('/owner/notifications'),
};
