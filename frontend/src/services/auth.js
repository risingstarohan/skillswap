import api from './api';
export const login = (body) => api.post('/auth/login', body).then((r) => r.data);
export const register = (body) => api.post('/auth/register', body).then((r) => r.data);
export const googleAuth = (body) => api.post('/auth/google', body).then((r) => r.data);
export const sendOtp = (body) => api.post('/auth/otp/send', body).then((r) => r.data);
export const verifyOtp = (body) => api.post('/auth/otp/verify', body).then((r) => r.data);
export const verifyMsg91Otp = (body) => api.post('/auth/otp/msg91/verify', body).then((r) => r.data);
export const getMsg91Config = () => api.get('/auth/otp/msg91/config').then((r) => r.data);
export const me = () => api.get('/auth/me').then((r) => r.data);
