import api from './axiosInstance';

export const farmerApi = {
  getRecentCollections: () => api.get('/farmer/milk-collections'),
  getMilkHistory: (params) => api.get('/farmer/milk-collections', { params }),
  getPayments: () => api.get('/farmer/payments'),
  getPaymentSummary: () => api.get('/farmer/payment-summary'),
  getPrices: () => api.get('/farmer/prices'),
  getNotifications: () => api.get('/farmer/notifications'),
};
