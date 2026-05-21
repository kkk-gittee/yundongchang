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

export function getCommentsByPost(postId: number, current = 1) {
  return api.get<any, { success: boolean; data: CommentItem[] }>(`/post-comments/of/post/${postId}`, {
    params: { current },
  });
}

export function addComment(data: { postId: number; content: string; parentId?: number; answerId?: number }) {
  return api.post<any, { success: boolean; data: number }>('/post-comments', data);
}

export function deleteComment(id: number) {
  return api.delete<any, { success: boolean }>(`/post-comments/${id}`);
}
