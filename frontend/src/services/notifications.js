import api from './api';
export const list = () => api.get('/notifications').then((r) => r.data);
export const unreadCount = () => api.get('/notifications/unread-count').then((r) => r.data);
export const markRead = (id) => api.put(`/notifications/${id}/read`).then((r) => r.data);
export const markAllRead = () => api.put('/notifications/read-all').then((r) => r.data);
