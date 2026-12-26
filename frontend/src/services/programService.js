import api from './api';

export const list = () => api.get('/programs');
export const create = (payload) => api.post('/programs', payload);
export const update = (id, payload) => api.put(`/programs/${id}`, payload);
export const remove = (id) => api.delete(`/programs/${id}`);
export const join = (id) => api.post(`/programs/${id}/join`);
export const leave = (id) => api.post(`/programs/${id}/leave`);
