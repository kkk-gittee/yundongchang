import { Settings, CheckCircle2, LayoutGrid, ReceiptText, Heart, MoreHorizontal, Share2, MessageCircle, Loader2, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useState, useEffect, useRef } from 'react';
import { UserInfo } from '../lib/auth';
import { getUserInfo, sign, getSignCount, isSignedToday, UserProfile } from '../api/user';
import { getMyPosts, likePost, deletePost, SportPostItem } from '../api/sport-post';
import { getMyOrders, OrderItem } from '../api/coupon';
import { getMyFollows } from '../api/follow';
import { getMyVenueOrders, cancelVenueOrder, VenueOrderItem } from '../api/venue-order';
import CommentSection from '../components/CommentSection';

interface ProfilePageProps {
  userInfo: UserInfo | null;
  onViewUser?: (userId: number) => void;
  refreshKey?: number;
}

export default function ProfilePage({ userInfo, onViewUser, refreshKey }: ProfilePageProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [myPosts, setMyPosts] = useState<SportPostItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [venueOrders, setVenueOrders] = useState<VenueOrderItem[]>([]);
  const [follows, setFollows] = useState<{ id: number; nickName: string; icon: string }[]>([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showVenueOrders, setShowVenueOrders] = useState(false);
  const [showFollows, setShowFollows] = useState(false);
  const [signCount, setSignCount] = useState(0);
  const [todaySigned, setTodaySigned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const postsRef = useRef<HTMLDivElement>(null);
  const [expandedComment, setExpandedComment] = useState<number | null>(null);

  useEffect(() => {
    if (!userInfo?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      getUserInfo(userInfo.id).catch(() => ({ data: null })),
      getMyPosts(1).catch(() => ({ data: [] })),
      getSignCount().catch(() => ({ data: 0 })),
      isSignedToday().catch(() => ({ data: false })),
      getMyOrders(1).catch(() => ({ data: [] })),
      getMyVenueOrders(1).catch(() => ({ data: [] })),
      getMyFollows().catch(() => ({ data: [] })),
    ]).then(([infoRes, postsRes, signRes, todayRes, ordersRes, venueOrdersRes, followsRes]) => {
      setProfile(infoRes.data);
      setMyPosts(postsRes.data || []);
      setOrders(ordersRes.data || []);
      setVenueOrders(venueOrdersRes.data || []);
      setFollows(followsRes.data || []);
      setSignCount(signRes.data || 0);
      setTodaySigned(todayRes.data || false);
    }).finally(() => {
      setLoading(false);
    });
  }, [userInfo?.id, refreshKey]);

  const handleSign = async () => {
    if (todaySigned || signing) return;
    setSigning(true);
    try {
      await sign();
      setSignCount((prev) => prev + 1);
      setTodaySigned(true);
    } catch {
      // 忽略
    } finally {
      setSigning(false);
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
        <span className="ml-3 text-gray-400 text-sm">加载中...</span>
      </div>
    );
  }

  // 生成签到日历（最近7天）
  const checkInDays = Array.from({ length: 7 }, (_, i) => i + 1);

  return (
    <main className="max-w-4xl mx-auto px-4 md:px-6 pt-4 space-y-6 pb-24 md:pb-12">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl shadow-sm border border-blue-100/50 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-60" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Avatar Section */}
          <div className="relative group cursor-pointer">
            <div className="absolute -inset-1 bg-gradient-to-tr from-blue-400 to-blue-600 rounded-full blur opacity-20 group-hover:opacity-40 transition" />
            {userInfo?.icon ? (
              <img
                src={userInfo.icon}
                alt={userInfo.nickName}
                className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl relative z-10"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-100 border-4 border-white shadow-xl relative z-10 flex items-center justify-center text-blue-600 font-bold text-3xl">
                {userInfo?.nickName?.charAt(0) || 'U'}
              </div>
            )}
            <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full z-20" />
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <h1 className="text-2xl font-bold text-[#181c22] font-lexend">{userInfo?.nickName || '用户'}</h1>
              {profile?.level && <span className="bg-blue-100 text-blue-600 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider">PRO</span>}
            </div>
            <p className="text-sm text-gray-500 font-medium">{profile?.bio || '这个人很懒，什么都没写~'}</p>

            {/* Stats */}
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
              <div className="hidden md:block w-px h-8 bg-gray-100" />
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold font-lexend text-orange-500">{profile?.credits || 0}</span>
                <span className="text-xs text-gray-400 font-bold">积分</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {}}
            className="absolute top-0 right-0 p-2 text-gray-300 hover:text-blue-500 hover:bg-white rounded-full shadow-sm transition-all"
          >
            <Settings size={22} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Check-in Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center text-green-500 mb-1">
          <CheckCircle2 size={32} fill="currentColor" className="text-green-500" fillOpacity={0.1} />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-[#181c22] font-lexend">
            {todaySigned ? '今日已签到' : '今日未签到'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">累计签到 {signCount} 天，继续加油！</p>
        </div>

        {/* Day Dots */}
        <div className="flex gap-3 pt-2">
          {checkInDays.map((day) => (
            <div
              key={day}
              className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                day <= (signCount % 7 || 7)
                  ? 'bg-green-100 text-green-600 border border-green-200'
                  : 'bg-gray-50 text-gray-400 border border-transparent'
              )}
            >
              {day}
            </div>
          ))}
        </div>

        <button
          onClick={handleSign}
          disabled={todaySigned || signing}
          className={cn(
            'w-full mt-4 py-3 rounded-2xl text-sm font-bold transition-all',
            todaySigned
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
          )}
        >
          {signing ? '签到中...' : todaySigned ? '已打卡' : '立即签到'}
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '我的动态', icon: LayoutGrid, color: 'text-blue-600', bg: 'bg-blue-50', action: () => postsRef.current?.scrollIntoView({ behavior: 'smooth' }) },
          { label: '优惠券订单', icon: ReceiptText, color: 'text-orange-500', bg: 'bg-orange-50', action: () => setShowOrders(!showOrders) },
          { label: '预约记录', icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-50', action: () => setShowVenueOrders(!showVenueOrders) },
          { label: '我的关注', icon: Heart, color: 'text-green-600', bg: 'bg-green-50', action: () => setShowFollows(!showFollows) },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.action}
            className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50 flex flex-col items-center justify-center gap-3 hover:bg-gray-50 transition-all group"
          >
            <div
              className={cn(
                item.bg,
                item.color,
                'w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform'
              )}
            >
              <item.icon size={22} />
            </div>
            <span className="text-xs font-bold text-[#181c22] whitespace-nowrap">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Orders Section */}
      {showOrders && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 space-y-4">
          <h3 className="text-lg font-bold text-[#181c22] font-lexend">优惠券订单</h3>
          {orders.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">暂无优惠券订单</div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl">
                  <div>
                    <div className="text-sm font-bold text-[#181c22]">优惠券订单</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">订单号: {order.id}</div>
                    <div className="text-[10px] text-gray-400">{formatTime(order.createTime)}</div>
                  </div>
                  <span className={cn(
                    'px-2.5 py-1 rounded-full text-[10px] font-bold',
                    order.status === 1 ? 'bg-green-100 text-green-600' :
                    order.status === 2 ? 'bg-green-100 text-green-600' :
                    order.status === 3 ? 'bg-blue-100 text-blue-600' :
                    'bg-gray-100 text-gray-500'
                  )}>
                    {order.status === 1 ? '已支付' : order.status === 2 ? '已支付' : order.status === 3 ? '已核销' : '已取消'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Venue Orders Section */}
      {showVenueOrders && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 space-y-4">
          <h3 className="text-lg font-bold text-[#181c22] font-lexend">预约记录</h3>
          {venueOrders.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">暂无预约记录</div>
          ) : (
            <div className="space-y-3">
              {venueOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-xl">
                  <div>
                    <div className="text-sm font-bold text-[#181c22]">场馆预约</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">订单号: {order.id}</div>
                    <div className="text-[10px] text-gray-400">预约时间: {order.bookDate} {order.bookSlot}</div>
                    <div className="text-[10px] text-gray-400">{formatTime(order.createTime)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'px-2.5 py-1 rounded-full text-[10px] font-bold',
                      order.status === 1 ? 'bg-green-100 text-green-600' :
                      order.status === 2 ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-500'
                    )}>
                      {order.status === 1 ? '已预约' : order.status === 2 ? '已使用' : '已取消'}
                    </span>
                    {order.status === 1 && (
                      <button
                        onClick={async () => {
                          if (!confirm('确定要取消这个预约吗？')) return;
                          try {
                            await cancelVenueOrder(order.id);
                            setVenueOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 3 } : o));
                            alert('预约已取消');
                          } catch (err: any) {
                            alert(err?.response?.data?.errorMsg || '取消失败，请重试');
                          }
                        }}
                        className="text-[10px] text-red-500 hover:text-red-600 font-bold"
                      >
                        取消
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Follows Section */}
      {showFollows && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 space-y-4">
          <h3 className="text-lg font-bold text-[#181c22] font-lexend">我的关注</h3>
          {follows.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">暂未关注任何人</div>
          ) : (
            <div className="space-y-3">
              {follows.map((user) => (
                <div
                  key={user.id}
                  onClick={() => onViewUser?.(user.id)}
                  className="flex items-center gap-3 p-3 bg-green-50 rounded-xl cursor-pointer hover:bg-green-100 transition-colors"
                >
                  {user.icon ? (
                    <img src={user.icon} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-sm">
                      {user.nickName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <span className="text-sm font-bold text-[#181c22]">{user.nickName}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Posts Feed */}
      <div ref={postsRef} className="space-y-6">
        <h3 className="text-lg font-bold text-[#181c22] px-2 font-lexend">我的动态列表</h3>

        {myPosts.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">还没有发布过动态</div>
        ) : (
          myPosts.map((post) => {
            const images = parseImages(post.images);
            return (
              <article key={post.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50 flex flex-col gap-4">
                <div className="flex justify-between">
                  <div className="flex items-center gap-3">
                    {userInfo?.icon ? (
                      <img src={userInfo.icon} alt="Me" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                        {userInfo?.nickName?.charAt(0) || 'U'}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-bold text-[#181c22]">{userInfo?.nickName || '用户'}</div>
                      <div className="text-[10px] text-gray-400 font-medium">{formatTime(post.createTime)}</div>
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      if (!confirm('确定要删除这条动态吗？')) return;
                      try {
                        await deletePost(post.id);
                        setMyPosts(prev => prev.filter(p => p.id !== post.id));
                        alert('动态已删除');
                      } catch (err: any) {
                        alert(err?.response?.data?.errorMsg || '删除失败，请重试');
                      }
                    }}
                    className="text-gray-300 hover:text-red-500"
                  >
                    <MoreHorizontal size={20} />
                  </button>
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
                        setMyPosts((prev) =>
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
                  <button
                    onClick={() => {}}
                    className="ml-auto text-gray-300 hover:text-blue-500"
                  >
                    <Share2 size={18} />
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
