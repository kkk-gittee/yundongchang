import { Plus, Heart, MessageCircle, Share2, ChevronLeft, ChevronRight, MoreHorizontal, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useState, useEffect, useCallback } from 'react';
import { getHotPosts, getNewPosts, getFollowPosts, likePost, SportPostItem } from '../api/sport-post';
import CreatePostModal from '../components/CreatePostModal';
import CommentSection from '../components/CommentSection';

interface SportsCircleProps {
  onViewUser?: (userId: number) => void;
}

export default function SportsCircle({ onViewUser }: SportsCircleProps) {
  const [activeTab, setActiveTab] = useState('推荐');
  const tabs = ['推荐', '最新', '关注'];
  const [posts, setPosts] = useState<SportPostItem[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [expandedComment, setExpandedComment] = useState<number | null>(null);

  const loadPosts = useCallback(() => {
    setLoading(true);
    if (activeTab === '关注') {
      const lastId = posts.length > 0 ? posts[posts.length - 1].id : 0;
      getFollowPosts(lastId, 0)
        .then((res) => setPosts(res.data?.list || []))
        .catch(() => setPosts([]))
        .finally(() => setLoading(false));
    } else if (activeTab === '最新') {
      getNewPosts(page)
        .then((res) => setPosts(res.data || []))
        .catch(() => setPosts([]))
        .finally(() => setLoading(false));
    } else {
      getHotPosts(page)
        .then((res) => setPosts(res.data || []))
        .catch(() => setPosts([]))
        .finally(() => setLoading(false));
    }
  }, [activeTab, page]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleLike = async (postId: number) => {
    try {
      await likePost(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, isLike: !p.isLike, liked: p.isLike ? p.liked - 1 : p.liked + 1 } : p
        )
      );
    } catch {
      // 忽略
    }
  };

  const parseImages = (images: string): string[] => {
    if (!images) return [];
    return images.split(',').filter(Boolean);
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
      const days = Math.floor(hours / 24);
      if (days < 7) return `${days}天前`;
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    } catch {
      return time;
    }
  };

  return (
    <div className="pt-20 md:pt-4 px-4 md:px-6 max-w-4xl mx-auto pb-24 md:pb-12">
      {/* Page Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-[#181c22] font-lexend">运动圈子</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-5 md:px-7 py-2.5 rounded-full flex items-center gap-2 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 group"
        >
          <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          <span className="text-sm font-bold">发布动态</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-gray-100 mb-8 relative">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setPage(1);
            }}
            className={cn(
              'pb-4 text-sm font-bold transition-all relative z-10',
              activeTab === tab ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
            )}
          >
            {tab}
            {activeTab === tab && (
              <motion.div layoutId="circleTab" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Feed List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 size={32} className="animate-spin text-blue-500" />
          <span className="ml-3 text-gray-400 text-sm">加载中...</span>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">暂无动态</div>
      ) : (
        <div className="space-y-6">
          {posts.map((post, idx) => {
            const images = parseImages(post.images);
            return (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                className="bg-white rounded-3xl p-5 md:p-6 shadow-sm border border-gray-50 flex flex-col gap-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="relative cursor-pointer"
                      onClick={() => onViewUser?.(post.userId)}
                    >
                      {post.icon ? (
                        <img src={post.icon} alt={post.name} className="w-12 h-12 rounded-full object-cover border-2 border-blue-50 hover:scale-110 transition-transform" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border-2 border-blue-50 hover:scale-110 transition-transform">
                          {post.name?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-bold text-[#181c22] cursor-pointer hover:text-blue-600 transition-colors"
                          onClick={() => onViewUser?.(post.userId)}
                        >
                          {post.name || '匿名用户'}
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400 font-medium">{formatTime(post.createTime)}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {}}
                    className="p-2 text-gray-300 hover:text-gray-600 transition-colors"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  {post.title && <p className="text-sm font-bold text-[#181c22]">{post.title}</p>}
                  <p className="text-sm text-gray-600 leading-relaxed font-medium">{post.content}</p>

                  {images.length > 0 && (
                    <div
                      className={cn(
                        'grid gap-2 overflow-hidden rounded-2xl',
                        images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                      )}
                    >
                      {images.map((img, i) => (
                        <div key={i} className="aspect-[4/3] relative group overflow-hidden">
                          <img
                            src={img}
                            alt="post asset"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Interaction Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-2">
                  <div className="flex items-center gap-6 text-gray-400">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold hover:text-red-500 transition-all active:scale-90 group"
                    >
                      <Heart
                        size={18}
                        className={cn('transition-colors group-hover:fill-red-500', post.isLike && 'fill-red-500 text-red-500')}
                      />
                      <span className={cn(post.isLike && 'text-red-500')}>{post.liked}</span>
                    </button>
                    <button
                      onClick={() => setExpandedComment(expandedComment === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 text-xs font-semibold hover:text-blue-600 transition-all active:scale-90"
                    >
                      <MessageCircle size={18} /> {post.comments}
                    </button>
                  </div>
                  <button
                    onClick={() => {}}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all active:scale-90"
                  >
                    <Share2 size={18} />
                  </button>
                </div>

                {/* Comment Section */}
                <CommentSection
                  postId={post.id}
                  visible={expandedComment === post.id}
                  onClose={() => setExpandedComment(null)}
                />
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center mt-12 gap-2">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:border-blue-500 transition-colors disabled:opacity-30"
        >
          <ChevronLeft size={16} />
        </button>
        <button className="w-9 h-9 flex items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md shadow-blue-100">
          {page}
        </button>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={posts.length < 10}
          className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:text-blue-600 text-sm font-bold disabled:opacity-30"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <CreatePostModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setPage(1);
          loadPosts();
        }}
      />
    </div>
  );
}
