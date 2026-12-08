import api from './api';
export const create = (body) => api.post('/reviews', body).then((r) => r.data);
export const forStudent = (id) => api.get(`/reviews/student/${id}`).then((r) => r.data);
export const given = () => api.get('/reviews/given').then((r) => r.data);
export const summary = (id) => api.get(`/reviews/student/${id}/summary`).then((r) => r.data);
