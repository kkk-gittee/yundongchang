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

export function getHotPosts(current = 1): Promise<any> {
  return api.get('/sport-post/hot', { params: { current } });
}

export function getMyPosts(current = 1): Promise<any> {
  return api.get('/sport-post/of/me', { params: { current } });
}

export interface ScrollResult {
  list: SportPostItem[];
  minTime: number;
  offset: number;
}

export function getFollowPosts(lastId: number, offset = 0): Promise<any> {
  return api.get('/sport-post/of/follow', { params: { lastId, offset } });
}

export function likePost(id: number): Promise<any> {
  return api.put(`/sport-post/like/${id}`);
}

export function getPostById(id: number): Promise<any> {
  return api.get(`/sport-post/${id}`);
}

export function getPostLikes(id: number): Promise<any> {
  return api.get(`/sport-post/likes/${id}`);
}

export function getPostsByUser(userId: number, current = 1): Promise<any> {
  return api.get('/sport-post/of/user', { params: { id: userId, current } });
}

export function getNewPosts(current = 1): Promise<any> {
  return api.get('/sport-post/new', { params: { current } });
}

export function createPost(data: { title: string; content: string; images?: string; venueId?: number }): Promise<any> {
  return api.post('/sport-post', data);
}

export function deletePost(id: number): Promise<any> {
  return api.delete(`/sport-post/${id}`);
}

export function uploadImage(file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload/sport-post', formData);
}
