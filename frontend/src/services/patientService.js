import api from './api';

// Doctor only
export const list = (params) => api.get('/patients', { params });
export const get = (id) => api.get(`/patients/${id}`);
export const measurements = (id, params) => api.get(`/patients/${id}/measurements`, { params });
export const updateThresholds = (id, thresholds) => api.put(`/patients/${id}/thresholds`, thresholds);
