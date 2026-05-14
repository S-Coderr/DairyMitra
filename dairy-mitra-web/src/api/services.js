import apiClient from './client'

// Auth
export const authAPI = {
  login: (data) => apiClient.post('/api/auth/login', data),
  registerOwner: (data) => apiClient.post('/api/auth/register-owner', data),
  registerFarmer: (data) => apiClient.post('/api/auth/register-farmer', data),
}

// Public
export const publicAPI = {
  getCompanies: () => apiClient.get('/api/companies'),
  getDairies: (companyId) => apiClient.get(`/api/companies/${companyId}/dairies`),
}

// Admin
export const adminAPI = {
  getDashboard: () => apiClient.get('/api/admin/dashboard'),
  getCompanies: () => apiClient.get('/api/admin/companies'),
  createCompany: (data) => apiClient.post('/api/admin/companies', data),
  updateCompany: (id, data) => apiClient.put(`/api/admin/companies/${id}`, data),
  getDairies: (params) => apiClient.get('/api/admin/dairies', { params }),
  getDairyDetail: (id) => apiClient.get(`/api/admin/dairies/${id}`),
  getUsers: (params) => apiClient.get('/api/admin/users', { params }),
  getRateCharts: () => apiClient.get('/api/admin/rate-charts'),
  createRateChart: (data) => apiClient.post('/api/admin/rate-charts', data),
  getPlatformReports: () => apiClient.get('/api/admin/reports/platform'),
}

// Dairy Owner
export const dairyOwnerAPI = {
  getDashboard: (date) => apiClient.get('/api/dairy-owner/reports/daily', { params: { date } }),
  getMyDairy: () => apiClient.get('/api/dairy-owner/my-dairy'),
  updateMyDairy: (data) => apiClient.put('/api/dairy-owner/my-dairy', data),
  getFarmers: (params) => apiClient.get('/api/dairy-owner/farmers', { params }),
  createFarmer: (data) => apiClient.post('/api/dairy-owner/farmers', data),
  getFarmerDetail: (id) => apiClient.get(`/api/dairy-owner/farmers/${id}`),
  getSupplierByCode: (code) => apiClient.get(`/api/suppliers/by-code/${code}`),
  getMilkEntries: (params) => apiClient.get('/api/milk-collections', { params }),
  createMilkEntry: (data) => apiClient.post('/api/milk-collections', data),
  getDailyReport: (date) => apiClient.get('/api/dairy-owner/reports/daily', { params: { date } }),
  getMonthlyReport: (month) => apiClient.get('/api/dairy-owner/reports/monthly', { params: { month } }),
  generatePayments: (data) => apiClient.post('/api/dairy-owner/payments/generate', data),
  getPayments: () => apiClient.get('/api/dairy-owner/payments'),
  markPaid: (id) => apiClient.put(`/api/dairy-owner/payments/${id}/mark-paid`),
}

// Farmer
export const farmerAPI = {
  getProfile: () => apiClient.get('/api/farmer/profile'),
  getMilkHistory: (params) => apiClient.get('/api/farmer/milk-history', { params }),
  getPayments: () => apiClient.get('/api/farmer/payments'),
  getDashboard: () => apiClient.get('/api/farmer/dashboard'),
}

// Rate Charts
export const rateAPI = {
  getActive: (companyId, cattleType) =>
    apiClient.get('/api/rate-charts/active', { params: { companyId, cattleType } }),
}
