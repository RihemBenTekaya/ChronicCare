import api from './api';

export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (payload) => api.post('/auth/register', payload);
export const me = () => api.get('/auth/me');
export const getProfile = () => api.get('/profile/me');
export const updateProfile = (payload) => api.put('/profile/me', payload);
