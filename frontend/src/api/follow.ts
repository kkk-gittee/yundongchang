import api from '../lib/api';

export function followUser(id: number, isFollow: boolean): Promise<any> {
  return api.put(`/follow/${id}/${isFollow}`);
}

export function checkFollowing(id: number): Promise<any> {
  return api.get(`/follow/or/not/${id}`);
}

export function getCommonFollows(id: number): Promise<any> {
  return api.get(`/follow/common/${id}`);
}

export function getMyFollows(): Promise<any> {
  return api.get('/follow/my');
}
