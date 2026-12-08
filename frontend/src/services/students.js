import api from './api';
export const list = (q) => api.get('/students', { params: q ? { q } : {} }).then((r) => r.data);
export const get = (id) => api.get(`/students/${id}`).then((r) => r.data);
export const update = (id, body) => api.put(`/students/${id}`, body).then((r) => r.data);
export const uploadAvatar = (id, file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post(`/students/${id}/avatar`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
};
