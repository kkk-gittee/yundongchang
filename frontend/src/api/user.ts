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

export function sendCode(phone: string) {
  const params = new URLSearchParams();
  params.append('phone', phone);
  return api.post<any, { success: boolean }>('/user/code', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
}

export function login(phone: string, code: string) {
  return api.post<any, { success: boolean; data: string }>('/user/login', { phone, code });
}

export function logout() {
  return api.post<any, { success: boolean }>('/user/logout');
}

export function getMe() {
  return api.get<any, { success: boolean; data: { id: number; nickName: string; icon: string } }>('/user/me');
}

export function getUserInfo(id: number) {
  return api.get<any, { success: boolean; data: UserProfile }>('/user/info/' + id);
}

export function sign() {
  return api.post<any, { success: boolean }>('/user/sign');
}

export function getSignCount() {
  return api.get<any, { success: boolean; data: number }>('/user/sign/count');
}

export function isSignedToday() {
  return api.get<any, { success: boolean; data: boolean }>('/user/sign/today');
}
