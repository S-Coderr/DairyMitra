import api from './axiosInstance';

export const authApi = {
  login: (data) => api.post('/auth/login', data),

  register: (data) => api.post('/auth/register', data),

  getCompanies: () => api.get('/auth/companies'),

  getCities: (companyId) =>
    api.get(`/auth/companies/${companyId}/cities`),

  getDairies: (companyId, city) =>
    api.get(`/auth/companies/${companyId}/cities/${city}/dairies`),

  getDairiesByCompany: (companyId) =>
    api.get(`/auth/companies/${companyId}/dairies`),
};