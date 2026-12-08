import api from './api';
export const get = () => api.get('/my-skills').then((r) => r.data);
export const addTeach = (body) => api.post('/my-skills/teach', body).then((r) => r.data);
export const addLearn = (body) => api.post('/my-skills/learn', body).then((r) => r.data);
export const updateTeach = (id, body) => api.put(`/my-skills/teach/${id}`, body).then((r) => r.data);
export const updateLearn = (id, body) => api.put(`/my-skills/learn/${id}`, body).then((r) => r.data);
export const removeTeach = (id) => api.delete(`/my-skills/teach/${id}`).then((r) => r.data);
export const removeLearn = (id) => api.delete(`/my-skills/learn/${id}`).then((r) => r.data);
