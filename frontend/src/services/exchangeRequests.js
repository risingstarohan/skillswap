import api from './api';
export const create = (body) => api.post('/exchange-requests', body).then((r) => r.data);
export const received = () => api.get('/exchange-requests/received').then((r) => r.data);
export const sent = () => api.get('/exchange-requests/sent').then((r) => r.data);
const act = (id, action) => api.put(`/exchange-requests/${id}/${action}`).then((r) => r.data);
export const accept = (id) => act(id, 'accept');
export const reject = (id) => act(id, 'reject');
export const cancel = (id) => act(id, 'cancel');
export const complete = (id) => act(id, 'complete');
