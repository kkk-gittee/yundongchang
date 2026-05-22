import api from '../lib/api';

export interface CommentItem {
  id: number;
  userId: number;
  postId: number;
  parentId: number;
  answerId: number;
  content: string;
  liked: number;
  createTime: string;
  userName?: string;
  userIcon?: string;
}

export function getCommentsByPost(postId: number, current = 1): Promise<any> {
  return api.get(`/post-comments/of/post/${postId}`, { params: { current } });
}

export function addComment(data: { postId: number; content: string; parentId?: number; answerId?: number }): Promise<any> {
  return api.post('/post-comments', data);
}

export function deleteComment(id: number): Promise<any> {
  return api.delete(`/post-comments/${id}`);
}
