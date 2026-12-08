import api from './api';
export const dashboard = () => api.get('/admin/dashboard').then((r) => r.data);
export const users = () => api.get('/admin/users').then((r) => r.data);
export const setUserStatus = (id, status) => api.put(`/admin/users/${id}/status`, { status }).then((r) => r.data);
export const reports = () => api.get('/admin/reports').then((r) => r.data);
export const updateReport = (id, body) => api.put(`/admin/reports/${id}`, body).then((r) => r.data);
export const requests = () => api.get('/admin/requests').then((r) => r.data);
export const sessions = () => api.get('/admin/sessions').then((r) => r.data);
