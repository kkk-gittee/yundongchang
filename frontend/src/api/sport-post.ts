import api from '../lib/api';

export interface SportPostItem {
  id: number;
  venueId: number;
  userId: number;
  icon: string;
  name: string;
  isLike: boolean;
  title: string;
  images: string;
  content: string;
  liked: number;
  comments: number;
  createTime: string;
}

export function getHotPosts(current = 1) {
  return api.get<any, { success: boolean; data: SportPostItem[] }>('/sport-post/hot', {
    params: { current },
  });
}

export function getMyPosts(current = 1) {
  return api.get<any, { success: boolean; data: SportPostItem[] }>('/sport-post/of/me', {
    params: { current },
  });
}

export interface ScrollResult {
  list: SportPostItem[];
  minTime: number;
  offset: number;
}

export function getFollowPosts(lastId: number, offset = 0) {
  return api.get<any, { success: boolean; data: ScrollResult }>('/sport-post/of/follow', {
    params: { lastId, offset },
  });
}

export function likePost(id: number) {
  return api.put<any, { success: boolean }>(`/sport-post/like/${id}`);
}

export function getPostById(id: number) {
  return api.get<any, { success: boolean; data: SportPostItem }>(`/sport-post/${id}`);
}

export function getPostLikes(id: number) {
  return api.get<any, { success: boolean; data: { id: number; nickName: string; icon: string }[] }>(`/sport-post/likes/${id}`);
}

export function getPostsByUser(userId: number, current = 1) {
  return api.get<any, { success: boolean; data: SportPostItem[] }>('/sport-post/of/user', {
    params: { id: userId, current },
  });
}

export function getNewPosts(current = 1) {
  return api.get<any, { success: boolean; data: SportPostItem[] }>('/sport-post/new', {
    params: { current },
  });
}

export function createPost(data: { title: string; content: string; images?: string; venueId?: number }) {
  return api.post<any, { success: boolean; data: number }>('/sport-post', data);
}

export function deletePost(id: number) {
  return api.delete<any, { success: boolean }>(`/sport-post/${id}`);
}

export function uploadImage(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return api.post<any, { success: boolean; data: string }>('/upload/sport-post', formData);
}
