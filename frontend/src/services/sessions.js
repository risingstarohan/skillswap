import api from './api';

export const list = (status) => api.get('/sessions', { params: status ? { status } : {} }).then((r) => r.data);
export const get = (id) => api.get(`/sessions/${id}`).then((r) => r.data);
export const create = (body) => api.post('/sessions', body).then((r) => r.data);
export const update = (id, body) => api.put(`/sessions/${id}`, body).then((r) => r.data);

const act = (id, action) => api.put(`/sessions/${id}/${action}`).then((r) => r.data);
export const accept = (id) => act(id, 'accept');
export const reject = (id) => act(id, 'reject');
export const cancel = (id) => api.post(`/sessions/${id}/cancel`).then((r) => r.data).catch(() => act(id, 'cancel'));
export const complete = (id) => api.post(`/sessions/${id}/complete`).then((r) => r.data).catch(() => act(id, 'complete'));
export const start = (id) => api.post(`/sessions/${id}/start`).then((r) => r.data);
export const join = (id) => api.post(`/sessions/${id}/join`).then((r) => r.data);
