import api from '../lib/api';

export function followUser(id: number, isFollow: boolean) {
  return api.put<any, { success: boolean }>(`/follow/${id}/${isFollow}`);
}

export function checkFollowing(id: number) {
  return api.get<any, { success: boolean; data: boolean }>(`/follow/or/not/${id}`);
}

export function getCommonFollows(id: number) {
  return api.get<any, { success: boolean; data: { id: number; nickName: string; icon: string }[] }>(`/follow/common/${id}`);
}

export function getMyFollows() {
  return api.get<any, { success: boolean; data: { id: number; nickName: string; icon: string }[] }>('/follow/my');
}
