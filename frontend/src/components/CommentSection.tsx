import { useState, useEffect } from 'react';
import { Send, Trash2, MessageCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { getCommentsByPost, addComment, deleteComment, CommentItem } from '../api/comment';
import { getUser } from '../lib/auth';

interface CommentSectionProps {
  postId: number;
  visible: boolean;
  onClose: () => void;
}

export default function CommentSection({ postId, visible, onClose }: CommentSectionProps) {
  const currentUser = getUser();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    getCommentsByPost(postId)
      .then((res) => setComments(res.data || []))
      .catch(() => setComments([]))
      .finally(() => setLoading(false));
  }, [postId, visible]);

  const handleSubmit = async () => {
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    try {
      await addComment({ postId, content: newComment.trim() });
      setNewComment('');
      // 重新加载评论
      const res = await getCommentsByPost(postId);
      setComments(res.data || []);
    } catch {
      // 忽略
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      // 忽略
    }
  };

  const formatTime = (time: string) => {
    if (!time) return '';
    try {
      const date = new Date(time);
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      const minutes = Math.floor(diff / 60000);
      if (minutes < 1) return '刚刚';
      if (minutes < 60) return `${minutes}分钟前`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}小时前`;
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    } catch {
      return time;
    }
  };

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <div className="border-t border-gray-50 pt-4 mt-2">
          {/* Comment Input */}
          <div className="flex items-center gap-3 mb-4">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="写评论..."
              className="flex-1 bg-gray-50 rounded-full px-4 py-2 text-sm text-[#181c22] placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-200"
            />
            <button
              onClick={handleSubmit}
              disabled={!newComment.trim() || submitting}
              className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all active:scale-90 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </div>

          {/* Comment List */}
          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 size={18} className="animate-spin text-blue-500" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-xs">暂无评论，快来抢沙发吧</div>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3 group">
                  {comment.userIcon ? (
                    <img src={comment.userIcon} alt="" className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-[10px] font-bold flex-shrink-0">
                      {comment.userName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#181c22]">{comment.userName || '匿名用户'}</span>
                      <span className="text-[10px] text-gray-300">{formatTime(comment.createTime)}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{comment.content}</p>
                  </div>
                  {currentUser?.id === comment.userId && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
