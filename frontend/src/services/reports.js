import api from './api';
export const create = (body) => api.post('/reports', body).then((r) => r.data);
