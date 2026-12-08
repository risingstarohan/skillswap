import api from './api';
const clean = (p = {}) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v != null));
export const list = (params) => api.get('/skills', { params: clean(params) }).then((r) => r.data);
export const categories = () => api.get('/skills/categories').then((r) => r.data);
export const students = (id, type = 'teach') => api.get(`/skills/${id}/students`, { params: { type } }).then((r) => r.data);
export const create = (body) => api.post('/skills', body).then((r) => r.data);
export const update = (id, body) => api.put(`/skills/${id}`, body).then((r) => r.data);
export const remove = (id) => api.delete(`/skills/${id}`).then((r) => r.data);
