import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Smartphone, KeyRound, ArrowRight, Loader2 } from 'lucide-react';
import { sendCode, login } from '../api/user';
import { setToken, setUser } from '../lib/auth';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleSendCode = useCallback(async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setError('请输入正确的手机号');
      return;
    }
    setError('');
    try {
      await sendCode(phone);
      setCodeSent(true);
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            timerRef.current = null;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      timerRef.current = timer;
    } catch (e: any) {
      setError(e.message || '发送验证码失败');
    }
  }, [phone]);

  const handleLogin = useCallback(async () => {
    if (!code || code.length < 4) {
      setError('请输入验证码');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await login(phone, code);
      setToken(res.data);
      // 获取用户信息（失败不影响登录）
      try {
        const { getMe } = await import('../api/user');
        const meRes = await getMe();
        if (meRes.data) {
          setUser(meRes.data);
        }
      } catch {}
      onLoginSuccess();
    } catch (e: any) {
      setError(e.message || '登录失败');
    } finally {
      setLoading(false);
    }
  }, [phone, code, onLoginSuccess]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-blue-600 shadow-lg shadow-blue-200 mb-6"
          >
            <span className="text-3xl font-bold text-white font-lexend italic">云</span>
          </motion.div>
          <h1 className="text-3xl font-bold text-[#181c22] font-lexend">云动场</h1>
          <p className="text-sm text-gray-400 mt-2">智能场馆预订与运动社交平台</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-100/50 p-8 border border-gray-50">
          <div className="space-y-5">
            {/* Phone Input */}
            <div>
              <label className="text-sm font-bold text-gray-600 mb-2 block">手机号</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Smartphone size={18} />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setCodeSent(false);
                    setCode('');
                  }}
                  placeholder="请输入手机号"
                  maxLength={11}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all text-sm"
                />
              </div>
            </div>

            {/* Code Input */}
            <div>
              <label className="text-sm font-bold text-gray-600 mb-2 block">验证码</label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                    <KeyRound size={18} />
                  </div>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="请输入验证码"
                    maxLength={6}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all text-sm"
                  />
                </div>
                <button
                  onClick={handleSendCode}
                  disabled={countdown > 0}
                  className="whitespace-nowrap px-5 py-3 rounded-2xl text-sm font-bold transition-all disabled:bg-gray-100 disabled:text-gray-400 bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95"
                >
                  {countdown > 0 ? `${countdown}s` : '获取验证码'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-xs font-medium"
              >
                {error}
              </motion.p>
            )}

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading || !phone || !code || !codeSent}
              className="w-full py-3.5 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all active:scale-[0.98] disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  登录
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-[10px] text-gray-400">
              登录即表示同意 <span className="text-blue-500 cursor-pointer">用户协议</span> 和 <span className="text-blue-500 cursor-pointer">隐私政策</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
