import api from './api';
export const list = () => api.get('/matches').then((r) => r.data);
