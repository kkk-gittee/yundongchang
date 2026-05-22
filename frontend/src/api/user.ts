import api from '../lib/api';

export interface UserProfile {
  userId: number;
  city: string;
  bio: string;
  fansCount: number;
  followCount: number;
  gender: number;
  birthday: string;
  credits: number;
  level: number;
}

export function sendCode(phone: string): Promise<any> {
  const params = new URLSearchParams();
  params.append('phone', phone);
  return api.post('/user/code', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
}

export function login(phone: string, code: string): Promise<any> {
  return api.post('/user/login', { phone, code });
}

export function logout(): Promise<any> {
  return api.post('/user/logout');
}

export function getMe(): Promise<any> {
  return api.get('/user/me');
}

export function getUserInfo(id: number): Promise<any> {
  return api.get('/user/info/' + id);
}

export function sign(): Promise<any> {
  return api.post('/user/sign');
}

export function getSignCount(): Promise<any> {
  return api.get('/user/sign/count');
}

export function isSignedToday(): Promise<any> {
  return api.get('/user/sign/today');
}
