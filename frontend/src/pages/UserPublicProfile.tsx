import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, MessageCircle, Share2, UserPlus, UserCheck, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { getUserInfo, UserProfile } from '../api/user';
import { getPostsByUser, likePost, SportPostItem } from '../api/sport-post';
import { followUser, checkFollowing } from '../api/follow';
import CommentSection from '../components/CommentSection';

interface UserPublicProfileProps {
  userId: number;
  onBack: () => void;
}

export default function UserPublicProfile({ userId, onBack }: UserPublicProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userName, setUserName] = useState('');
  const [userIcon, setUserIcon] = useState('');
  const [posts, setPosts] = useState<SportPostItem[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [expandedComment, setExpandedComment] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getUserInfo(userId).catch(() => ({ data: null })),
      getPostsByUser(userId).catch(() => ({ data: [] })),
      checkFollowing(userId).catch(() => ({ data: false })),
    ]).then(([infoRes, postsRes, followRes]) => {
      setProfile(infoRes.data);
      setPosts(postsRes.data || []);
      setIsFollowing(followRes.data || false);
      setLoading(false);
    });

    // 获取用户基本信息
    import('../lib/api').then(({ default: api }) => {
      api.get(`/user/${userId}`).then((res: any) => {
        if (res.data) {
          setUserName(res.data.nickName || '');
          setUserIcon(res.data.icon || '');
        }
      });
    });
  }, [userId]);

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      await followUser(userId, !isFollowing);
      setIsFollowing(!isFollowing);
      setProfile((prev) => prev ? {
        ...prev,
        fansCount: isFollowing ? prev.fansCount - 1 : prev.fansCount + 1,
      } : prev);
    } catch {
      // 忽略
    } finally {
      setFollowLoading(false);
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
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    } catch {
      return time;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40">
        <Loader2 size={32} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 md:px-6 pt-4 space-y-6 pb-24 md:pb-12">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors text-sm font-bold"
      >
        <ArrowLeft size={18} />
        返回
      </button>

      {/* Profile Header */}
      <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl shadow-sm border border-blue-100/50 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-60" />
        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Avatar */}
          <div className="relative">
            {userIcon ? (
              <img src={userIcon} alt={userName} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 border-4 border-white shadow-xl flex items-center justify-center text-blue-600 font-bold text-3xl">
                {userName?.charAt(0) || 'U'}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <h1 className="text-2xl font-bold text-[#181c22] font-lexend">{userName || '用户'}</h1>
            <p className="text-sm text-gray-500 font-medium">{profile?.bio || '这个人很懒，什么都没写~'}</p>

            <div className="flex items-center justify-center md:justify-start gap-10 pt-4">
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold font-lexend text-[#181c22]">{profile?.fansCount || 0}</span>
                <span className="text-xs text-gray-400 font-bold">粉丝</span>
              </div>
              <div className="hidden md:block w-px h-8 bg-gray-100" />
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold font-lexend text-[#181c22]">{profile?.followCount || 0}</span>
                <span className="text-xs text-gray-400 font-bold">关注</span>
              </div>
            </div>
          </div>

          {/* Follow Button */}
          <button
            onClick={handleFollow}
            disabled={followLoading}
            className={cn(
              'px-6 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2',
              isFollowing
                ? 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500'
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200'
            )}
          >
            {followLoading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : isFollowing ? (
              <>
                <UserCheck size={14} />
                已关注
              </>
            ) : (
              <>
                <UserPlus size={14} />
                关注
              </>
            )}
          </button>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-[#181c22] px-2 font-lexend">TA的动态</h3>
        {posts.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">暂无动态</div>
        ) : (
          posts.map((post) => {
            const images = parseImages(post.images);
            return (
              <article key={post.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {userIcon ? (
                    <img src={userIcon} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                      {userName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-bold text-[#181c22]">{userName || '用户'}</div>
                    <div className="text-[10px] text-gray-400 font-medium">{formatTime(post.createTime)}</div>
                  </div>
                </div>

                {post.title && <p className="text-sm font-bold text-[#181c22]">{post.title}</p>}
                <p className="text-sm text-gray-600 leading-relaxed font-medium">{post.content}</p>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 rounded-2xl overflow-hidden border border-gray-50">
                    {images.map((img, i) => (
                      <img key={i} src={img} alt="post" className="w-full h-32 object-cover" />
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-8 pt-2 text-gray-400">
                  <button
                    onClick={async () => {
                      try {
                        await likePost(post.id);
                        setPosts((prev) =>
                          prev.map((p) =>
                            p.id === post.id ? { ...p, isLike: !p.isLike, liked: p.isLike ? p.liked - 1 : p.liked + 1 } : p
                          )
                        );
                      } catch {}
                    }}
                    className="flex items-center gap-1.5 text-[10px] font-bold hover:text-red-500 transition-all"
                  >
                    <Heart size={18} className={cn(post.isLike && 'fill-red-500 text-red-500')} /> {post.liked}
                  </button>
                  <button
                    onClick={() => setExpandedComment(expandedComment === post.id ? null : post.id)}
                    className="flex items-center gap-1.5 text-[10px] font-bold hover:text-blue-500 transition-all"
                  >
                    <MessageCircle size={18} /> {post.comments}
                  </button>
                </div>

                <CommentSection
                  postId={post.id}
                  visible={expandedComment === post.id}
                  onClose={() => setExpandedComment(null)}
                />
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
