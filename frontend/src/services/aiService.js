import api from './api';

export const generateDraft = (payload) => api.post('/ai/draft', payload);
export const summarizeText = (payload) => api.post('/ai/summarize', payload);
