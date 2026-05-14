import api from './axiosInstance';

export const superAdminApi = {
  getStats: () => api.get('/super-admin/stats'),
  getCompanies: () => api.get('/super-admin/companies'),
  createCompany: (data) => api.post('/super-admin/companies', data),
  updateCompany: (id, data) => api.put(`/super-admin/companies/${id}`, data),
  deleteCompany: (id) => api.delete(`/super-admin/companies/${id}`),
  addSubscription: (id, data) => api.post(`/super-admin/companies/${id}/subscription`, data),
  getSubscriptions: () => api.get('/super-admin/subscriptions'),
  getPendingAdmins: () => api.get('/super-admin/pending-admins'),
  approveAdmin: (id, data) => api.post(`/super-admin/approve-admin/${id}`, data),
  rejectAdmin: (id, data) => api.post(`/super-admin/reject-admin/${id}`, data),
  getAdmins: () => api.get('/super-admin/admins'),
  getOwners: () => api.get('/super-admin/owners'),
  getFarmers: () => api.get('/super-admin/farmers'),
};
