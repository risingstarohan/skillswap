import api from './api';
export const get = () => api.get('/dashboard').then((r) => r.data);
