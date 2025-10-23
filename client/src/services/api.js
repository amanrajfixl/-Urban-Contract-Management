import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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

export const authAPI = {
  getNonce: (walletAddress) => api.post('/auth/nonce', { walletAddress }),
  verifySignature: (walletAddress, signature) => 
    api.post('/auth/verify', { walletAddress, signature }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updateUserRole: (walletAddress, role) => 
    api.put(`/users/${walletAddress}/role`, { role }),
  getAllUsers: () => api.get('/users'),
};

export const contractAPI = {
  createContract: (data) => api.post('/contracts/create', data),
  activateContract: (contractId, privateKey) => 
    api.post(`/contracts/${contractId}/activate`, { privateKey }),
  submitMilestone: (contractId, milestoneIndex, privateKey) => 
    api.post(`/contracts/${contractId}/milestones/${milestoneIndex}/submit`, { privateKey }),
  approveMilestone: (contractId, milestoneIndex, privateKey, paymentAmount) => 
    api.post(`/contracts/${contractId}/milestones/${milestoneIndex}/approve`, { 
      privateKey, 
      paymentAmount 
    }),
  getContract: (contractId) => api.get(`/contracts/${contractId}`),
  getAllContracts: (status) => {
    const params = status !== undefined ? { status } : {};
    return api.get('/contracts', { params });
  },
  uploadDocument: (formData) => 
    api.post('/contracts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export default api;
