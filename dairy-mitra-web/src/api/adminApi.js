import api from './axiosInstance';

export const adminApi = {
  getMilkCollectionsToday: () => api.get('/admin/milk-collections'),
  getProfile: () => api.get('/admin/profile'),
  updateProfile: (data) => api.put('/admin/profile', data),
  getPrices: () => api.get('/admin/prices'),
  setPrice: (data) => api.post('/admin/prices', data),
  getPendingOwners: () => api.get('/admin/pending-owners'),
  approveOwner: (id, data) => api.post(`/admin/approve-owner/${id}`, data),
  rejectOwner: (id, data) => api.post(`/admin/reject-owner/${id}`, data),
  addOwnerPayment: (data) => api.post('/admin/owner-payments', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMilkReports: (params) => api.get('/admin/milk-collections', { params }),
  exportMilkCollections: (params) => api.get('/admin/milk-collections/export', { params, responseType: 'blob' }),
  getNotifications: () => api.get('/admin/notifications'),
  getOwnersWithFarmers: () => api.get('/admin/owners-with-farmers'),
};
