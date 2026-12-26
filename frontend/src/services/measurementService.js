import api from './api';

export const create = (payload) => api.post('/measurements', payload);
export const listMine = (params) => api.get('/measurements/me', { params });
export const update = (id, payload) => api.put(`/measurements/${id}`, payload);
export const remove = (id) => api.delete(`/measurements/${id}`);

// Doctor notes
export const listNotes = (measurementId) => api.get(`/measurements/${measurementId}/notes`);
export const createNote = (measurementId, content) => api.post('/notes', { measurementId, content });
export const updateNote = (id, content) => api.put(`/notes/${id}`, { content });
export const removeNote = (id) => api.delete(`/notes/${id}`);
