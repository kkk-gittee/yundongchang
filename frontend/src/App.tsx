import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  History,
  MapPin,
  Users,
  Search as SearchIcon,
  User,
  Activity,
  LogOut,
} from 'lucide-react';
import { cn } from './lib/utils';
import { TabType } from './types';
import { isLoggedIn, removeToken, getUser, setUser, type UserInfo } from './lib/auth';
import { getMe, logout as apiLogout } from './api/user';

// Page Views
import LoginPage from './pages/LoginPage';
import VenueBooking from './pages/VenueBooking';
import SportsCircle from './pages/SportsCircle';
import NearbyDiscovery from './pages/NearbyDiscovery';
import ProfilePage from './pages/ProfilePage';
import UserPublicProfile from './pages/UserPublicProfile';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('discovery');
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [userInfo, setUserInfo] = useState(getUser());
  const [viewingUserId, setViewingUserId] = useState<number | null>(null);
  const [profileRefreshKey, setProfileRefreshKey] = useState(0);

  // 检查登录状态并获取用户信息
  useEffect(() => {
    if (isLoggedIn()) {
      getMe()
        .then((res) => {
          if (res.data) {
            const user: UserInfo = { id: res.data.id, nickName: res.data.nickName, icon: res.data.icon };
            setUser(user);
            setUserInfo(user);
          }
        })
        .catch(() => {
          // token 无效，清除
          removeToken();
          setLoggedIn(false);
          setUserInfo(null);
        });
    }
  }, [loggedIn]);

  // 监听 401 事件，自动退出登录
  useEffect(() => {
    const handleLogout = () => {
      removeToken();
      setLoggedIn(false);
      setUserInfo(null);
    };
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const handleLoginSuccess = useCallback(() => {
    setLoggedIn(true);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // 忽略错误，直接清除本地状态
    }
    removeToken();
    setLoggedIn(false);
    setUserInfo(null);
  }, []);

  // 未登录显示登录页
  if (!loggedIn) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const titles: Record<TabType, string> = {
    booking: '场馆预订',
    circle: '运动圈子',
    discovery: '附近发现',
    profile: '个人中心',
  };

  const navItems = [
    { id: 'booking', label: '场馆预订', icon: MapPin },
    { id: 'circle', label: '运动圈子', icon: Users },
    { id: 'discovery', label: '附近发现', icon: SearchIcon },
    { id: 'profile', label: '个人中心', icon: User },
  ];

  const mobileNavItems = [
    { id: 'booking', label: '场馆', icon: Activity },
    { id: 'circle', label: '圈子', icon: Users },
    { id: 'discovery', label: '发现', icon: SearchIcon },
    { id: 'profile', label: '我的', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff]">
      {/* Top Navigation (Desktop) */}
      <nav className="fixed top-0 left-0 w-full h-[60px] z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 h-full w-full">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <div className="text-xl font-bold text-blue-600 italic tracking-tighter font-lexend cursor-pointer">
              云动场
            </div>
            <div className="h-6 w-px bg-gray-100 hidden md:block" />
            <h1 className="font-lexend font-bold text-[#181c22] hidden md:block">
              {titles[activeTab]}
            </h1>
          </div>

          {/* nav links (Desktop Only) */}
          <div className="hidden lg:flex gap-10 h-full">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={cn(
                  'h-full flex items-center px-1 text-sm font-bold transition-all relative',
                  activeTab === item.id ? 'text-blue-600' : 'text-gray-400 hover:text-blue-500'
                )}
              >
                {item.label}
                {activeTab === item.id && (
                  <motion.div
                    layoutId="desktopNavUnderline"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {}}
              className="p-2 text-blue-600 hover:bg-gray-50 rounded-full transition-colors relative"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full border border-white" />
            </button>
            <button
              onClick={() => {}}
              className="p-2 text-blue-600 hover:bg-gray-50 rounded-full transition-colors"
            >
              <History size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
              title="退出登录"
            >
              <LogOut size={18} />
            </button>
            {userInfo?.icon ? (
              <img
                src={userInfo.icon}
                alt="Avatar"
                onClick={() => setActiveTab('profile')}
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm cursor-pointer object-cover hover:scale-110 transition-transform"
              />
            ) : (
              <div
                onClick={() => setActiveTab('profile')}
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm cursor-pointer hover:scale-110 transition-transform"
              >
                {userInfo?.nickName?.charAt(0) || 'U'}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-[60px] pb-[80px] md:pb-0">
        <AnimatePresence mode="wait">
          {viewingUserId ? (
            <motion.div
              key="user-profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full h-full"
            >
              <UserPublicProfile userId={viewingUserId} onBack={() => { setViewingUserId(null); setProfileRefreshKey((k) => k + 1); }} />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full h-full"
            >
              {activeTab === 'discovery' && <NearbyDiscovery />}
              {activeTab === 'booking' && <VenueBooking />}
              {activeTab === 'circle' && <SportsCircle onViewUser={(id) => setViewingUserId(id)} />}
              {activeTab === 'profile' && <ProfilePage userInfo={userInfo} onViewUser={(id) => setViewingUserId(id)} refreshKey={profileRefreshKey} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] h-[80px] z-50 px-4 flex items-center justify-around rounded-t-3xl">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as TabType)}
            className={cn(
              'flex flex-col items-center gap-1.5 px-4 py-2 rounded-2xl transition-all duration-300 relative',
              activeTab === item.id ? 'scale-110 text-blue-600 font-bold' : 'text-gray-400 font-medium'
            )}
          >
            <item.icon
              size={22}
              className={cn('transition-transform', activeTab === item.id && 'scale-110')}
              fill={activeTab === item.id ? 'currentColor' : 'none'}
              fillOpacity={0.2}
            />
            <span className="text-[10px] font-lexend">{item.label}</span>
            {activeTab === item.id && (
              <motion.div
                layoutId="mobileNavDot"
                className="absolute -bottom-1 w-1 h-1 bg-blue-600 rounded-full"
              />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
