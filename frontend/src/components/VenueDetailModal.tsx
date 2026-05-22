import { motion, AnimatePresence } from 'motion/react';
import { X, MapPin, Clock, Star, Phone, Tag, Loader2, Zap, Calendar, Users, Check } from 'lucide-react';
import { VenueItem } from '../api/venue';
import { getCouponsByVenue, seckillOrder, purchaseCoupon, CouponItem } from '../api/coupon';
import { getVenueSlots, bookVenueSlot, getMyCouponsForVenue, VenueSlotsResult, TimeSlot, MyCouponOrder } from '../api/venue-order';
import { useState, useEffect, useCallback } from 'react';
import { cn } from '../lib/utils';

interface VenueDetailModalProps {
  venue: VenueItem | null;
  open: boolean;
  onClose: () => void;
}

function getDateLabel(dateStr: string, index: number): string {
  if (index === 0) return '今天';
  if (index === 1) return '明天';
  if (index === 2) return '后天';
  const d = new Date(dateStr);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return weekdays[d.getDay()];
}

function getSlotColor(available: number, capacity: number): string {
  if (available <= 0) return 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed';
  const ratio = available / capacity;
  if (ratio > 0.5) return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100 cursor-pointer';
  if (ratio > 0.2) return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100 cursor-pointer';
  return 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 cursor-pointer';
}

export default function VenueDetailModal({ venue, open, onClose }: VenueDetailModalProps) {
  // === 抢券相关 ===
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [ordering, setOrdering] = useState<number | null>(null);
  const [orderResult, setOrderResult] = useState<{ success: boolean; message: string } | null>(null);

  // === 预约相关 ===
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slotsData, setSlotsData] = useState<VenueSlotsResult | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  // === 选券相关 ===
  const [myCoupons, setMyCoupons] = useState<MyCouponOrder[]>([]);
  const [loadingCoupons4Book, setLoadingCoupons4Book] = useState(false);
  const [selectedCouponOrderId, setSelectedCouponOrderId] = useState<number | null>(null);

  // === 预约提交 ===
  const [booking, setBooking] = useState(false);
  const [bookResult, setBookResult] = useState<{ success: boolean; message: string } | null>(null);

  // 生成未来7天日期
  useEffect(() => {
    if (!open) return;
    const today = new Date();
    const dateList: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dateList.push(d.toISOString().split('T')[0]);
    }
    setDates(dateList);
    setSelectedDate(dateList[0]);
    setSelectedSlot(null);
    setSelectedCouponOrderId(null);
    setBookResult(null);
  }, [open]);

  // 加载优惠券（抢券区）
  useEffect(() => {
    if (!open || !venue) return;
    setLoadingCoupons(true);
    getCouponsByVenue(venue.id)
      .then((res) => setCoupons(res.data || []))
      .catch(() => setCoupons([]))
      .finally(() => setLoadingCoupons(false));
  }, [open, venue]);

  // 加载时段数据
  const loadSlots = useCallback(async () => {
    if (!venue || !selectedDate) return;
    setLoadingSlots(true);
    try {
      const res = await getVenueSlots(venue.id, selectedDate);
      setSlotsData(res.data);
    } catch {
      setSlotsData(null);
    } finally {
      setLoadingSlots(false);
    }
  }, [venue, selectedDate]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  // 选择时段后加载可用优惠券
  useEffect(() => {
    if (!selectedSlot || !venue) {
      setMyCoupons([]);
      setSelectedCouponOrderId(null);
      return;
    }
    setLoadingCoupons4Book(true);
    getMyCouponsForVenue(venue.id)
      .then((res) => setMyCoupons(res.data || []))
      .catch(() => setMyCoupons([]))
      .finally(() => setLoadingCoupons4Book(false));
  }, [selectedSlot, venue]);

  if (!open || !venue) return null;

  const images = venue.images ? venue.images.split(',').filter(Boolean) : [];
  const formatScore = (score: number) => (score / 10).toFixed(1);

  // === 抢券逻辑（保持不变）===
  const handleOrder = async (coupon: CouponItem) => {
    setOrdering(coupon.id);
    setOrderResult(null);
    try {
      if (coupon.type === 1) {
        await seckillOrder(coupon.id);
      } else {
        await purchaseCoupon(coupon.id);
      }
      setOrderResult({ success: true, message: '抢券成功！请在"我的订单"中查看' });
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, stock: c.stock != null ? c.stock - 1 : c.stock } : c))
      );
    } catch (err: any) {
      setOrderResult({ success: false, message: err?.response?.data?.errorMsg || '抢购失败，请重试' });
    } finally {
      setOrdering(null);
    }
  };

  // === 预约逻辑 ===
  const handleBook = async () => {
    if (!selectedSlot || !selectedDate || booking) return;
    setBooking(true);
    setBookResult(null);
    try {
      await bookVenueSlot({
        venueId: venue.id,
        couponOrderId: selectedCouponOrderId,
        date: selectedDate,
        slot: selectedSlot,
      });
      setBookResult({ success: true, message: '预约成功！' });
      setSelectedSlot(null);
      setSelectedCouponOrderId(null);
      // 刷新时段数据
      await loadSlots();
    } catch (err: any) {
      setBookResult({ success: false, message: err?.response?.data?.errorMsg || '预约失败，请重试' });
    } finally {
      setBooking(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Image Gallery */}
          <div className="relative h-64 overflow-hidden flex-shrink-0">
            <img
              src={images[0] || 'https://via.placeholder.com/800x400?text=Venue'}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <X size={20} />
            </button>
            <div className="absolute bottom-4 left-6 right-6">
              <h2 className="text-2xl font-bold text-white font-lexend mb-1">{venue.name}</h2>
              <div className="flex items-center gap-2">
                <div className="flex text-orange-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill={i < Math.floor(venue.score / 10) ? 'currentColor' : 'none'} className={i < Math.floor(venue.score / 10) ? '' : 'text-gray-300'} />
                  ))}
                </div>
                <span className="text-white text-sm font-bold">{formatScore(venue.score)}</span>
                <span className="text-white/60 text-sm">|</span>
                <span className="text-white/80 text-sm">{venue.area}</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Price */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-3xl font-bold text-red-500 font-lexend">¥{venue.avgPrice}</span>
                <span className="text-sm text-gray-400 ml-1">/场</span>
              </div>
              <div className="text-sm text-gray-500">已售 {venue.sold} 次</div>
            </div>

            {/* Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <MapPin size={18} className="text-gray-400 flex-shrink-0" />
                <span>{venue.address}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Clock size={18} className="text-gray-400 flex-shrink-0" />
                <span>{venue.openHours || '全天营业'}</span>
              </div>
              {venue.capacity && (
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Users size={18} className="text-gray-400 flex-shrink-0" />
                  <span>每时段容纳 {venue.capacity} 人</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Phone size={18} className="text-gray-400 flex-shrink-0" />
                <span>咨询电话: 400-888-8888</span>
              </div>
            </div>

            {/* ====== 优惠抢购区 ====== */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-[#181c22] mb-3 flex items-center gap-2">
                <Tag size={16} className="text-orange-500" /> 优惠抢购
              </h3>
              {loadingCoupons ? (
                <div className="flex justify-center py-4">
                  <Loader2 size={18} className="animate-spin text-blue-500" />
                </div>
              ) : coupons.length === 0 ? (
                <div className="text-center py-3 text-gray-400 text-xs">暂无优惠券</div>
              ) : (
                <div className="space-y-2">
                  {coupons.map((coupon) => (
                    <div
                      key={coupon.id}
                      className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-100"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-red-500 font-bold font-lexend text-lg">¥{(coupon.actualValue / 100).toFixed(0)}</div>
                        <div>
                          <div className="text-sm font-bold text-[#181c22]">{coupon.title}</div>
                          <div className="text-[10px] text-gray-400">{coupon.subTitle || `实付¥${(coupon.payValue / 100).toFixed(0)}`}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleOrder(coupon)}
                        disabled={ordering === coupon.id || (coupon.stock != null && coupon.stock <= 0)}
                        className="px-4 py-1.5 bg-red-500 text-white text-xs font-bold rounded-full hover:bg-red-600 transition-all active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        {ordering === coupon.id ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : coupon.stock != null && coupon.stock <= 0 ? (
                          '已抢完'
                        ) : (
                          <>
                            <Zap size={12} />
                            抢购
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {orderResult && (
                <div
                  className={`mt-2 p-2 rounded-lg text-xs font-medium text-center ${
                    orderResult.success ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
                  }`}
                >
                  {orderResult.message}
                </div>
              )}
            </div>

            {/* ====== 场馆预约区 ====== */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-[#181c22] mb-3 flex items-center gap-2">
                <Calendar size={16} className="text-blue-500" /> 预约场馆
              </h3>

              {/* Date Picker */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {dates.map((date, i) => (
                  <button
                    key={date}
                    onClick={() => {
                      setSelectedDate(date);
                      setSelectedSlot(null);
                      setSelectedCouponOrderId(null);
                      setBookResult(null);
                    }}
                    className={cn(
                      'flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border',
                      selectedDate === date
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                    )}
                  >
                    <div>{getDateLabel(date, i)}</div>
                    <div className="text-[10px] mt-0.5 opacity-80">{date.slice(5)}</div>
                  </button>
                ))}
              </div>

              {/* Time Slots Grid */}
              {loadingSlots ? (
                <div className="flex justify-center py-6">
                  <Loader2 size={18} className="animate-spin text-blue-500" />
                </div>
              ) : slotsData && slotsData.slots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {slotsData.slots.map((s) => (
                    <button
                      key={s.slot}
                      disabled={s.available <= 0}
                      onClick={() => {
                        if (s.available <= 0) return;
                        setSelectedSlot(selectedSlot === s.slot ? null : s.slot);
                        setSelectedCouponOrderId(null);
                        setBookResult(null);
                      }}
                      className={cn(
                        'p-2.5 rounded-xl border text-center transition-all',
                        selectedSlot === s.slot
                          ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-200'
                          : getSlotColor(s.available, s.capacity)
                      )}
                    >
                      <div className="text-xs font-bold">{s.slot}</div>
                      <div className="text-[10px] mt-1">
                        {s.available <= 0 ? '已满' : `剩${s.available}/${s.capacity}`}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-400 text-xs">暂无时段数据</div>
              )}

              {/* Selected Slot Info */}
              {selectedSlot && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100"
                >
                  <div className="flex items-center gap-2 text-sm text-blue-700 font-bold">
                    <Check size={14} />
                    <span>已选：{selectedDate} {selectedSlot}</span>
                  </div>

                  {/* Coupon Selection for Booking */}
                  <div className="mt-3">
                    <div className="text-xs font-bold text-gray-600 mb-2">选择优惠券（可选）</div>
                    {loadingCoupons4Book ? (
                      <Loader2 size={14} className="animate-spin text-blue-500" />
                    ) : myCoupons.length === 0 ? (
                      <div className="text-[10px] text-gray-400">暂无可用优惠券，将按原价预约</div>
                    ) : (
                      <div className="space-y-1.5">
                        <button
                          onClick={() => setSelectedCouponOrderId(null)}
                          className={cn(
                            'w-full text-left p-2 rounded-lg text-xs transition-all border',
                            selectedCouponOrderId === null
                              ? 'bg-blue-100 border-blue-300 text-blue-700 font-bold'
                              : 'bg-white border-gray-200 text-gray-600 hover:border-blue-200'
                          )}
                        >
                          不使用优惠券（原价 ¥{venue.avgPrice}）
                        </button>
                        {myCoupons.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => setSelectedCouponOrderId(c.id)}
                            className={cn(
                              'w-full text-left p-2 rounded-lg text-xs transition-all border',
                              selectedCouponOrderId === c.id
                                ? 'bg-orange-50 border-orange-300 text-orange-700 font-bold'
                                : 'bg-white border-gray-200 text-gray-600 hover:border-orange-200'
                            )}
                          >
                            优惠券 #{c.couponId}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Book Result */}
              {bookResult && (
                <div
                  className={`mt-2 p-2 rounded-lg text-xs font-medium text-center ${
                    bookResult.success ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
                  }`}
                >
                  {bookResult.message}
                </div>
              )}
            </div>

            {/* Images */}
            {images.length > 1 && (
              <div>
                <h3 className="text-sm font-bold text-[#181c22] mb-3">场馆环境</h3>
                <div className="grid grid-cols-3 gap-2">
                  {images.slice(1, 7).map((img, i) => (
                    <div key={i} className="aspect-square rounded-xl overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-[#181c22] mb-2">场馆介绍</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {venue.name}位于{venue.area}，是一家专业的运动场馆。场馆设施齐全，环境优雅，适合各类运动爱好者。我们提供优质的运动体验，欢迎您的到来！
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-2xl text-sm font-bold hover:bg-gray-50 transition-all"
            >
              关闭
            </button>
            <button
              onClick={handleBook}
              disabled={!selectedSlot || booking}
              className={cn(
                'flex-1 py-3 rounded-2xl text-sm font-bold transition-all active:scale-95 flex items-center justify-center gap-2',
                selectedSlot && !booking
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              )}
            >
              {booking ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <Calendar size={16} />
                  确认预约
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
