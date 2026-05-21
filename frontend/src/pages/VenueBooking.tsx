import { Search, MapPin, Clock, Star, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '../lib/utils';
import { getVenueTypes, getVenuesByType, searchVenues, VenueType, VenueItem, VenuePageResult } from '../api/venue';
import VenueDetailModal from '../components/VenueDetailModal';

export default function VenueBooking() {
  const [activeType, setActiveType] = useState<number | null>(null);
  const [types, setTypes] = useState<VenueType[]>([]);
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [selectedVenue, setSelectedVenue] = useState<VenueItem | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();

  // 加载场馆类型
  useEffect(() => {
    getVenueTypes()
      .then((res) => {
        setTypes(res.data || []);
      })
      .catch(() => {});
  }, []);

  // 搜索防抖
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setPage(1);
    }, 300);
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [searchText]);

  // 加载场馆列表
  useEffect(() => {
    setLoading(true);
    const task = debouncedSearchText
      ? searchVenues(debouncedSearchText, page)
      : activeType === null
        ? searchVenues('', page)
        : getVenuesByType(activeType, page);
    task
      .then((res) => {
        const data = res.data as VenuePageResult;
        if (data && data.list) {
          setVenues(data.list);
          setTotal(data.total || 0);
        } else {
          setVenues([]);
          setTotal(0);
        }
      })
      .catch(() => {
        setVenues([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [activeType, page, debouncedSearchText]);

  const handleSearch = () => {
    setDebouncedSearchText(searchText);
    setPage(1);
  };

  const handleTypeChange = (typeId: number | null) => {
    setActiveType(typeId);
    setSearchText('');
    setPage(1);
  };

  // 将 score（1~50）转为 1~5 显示
  const formatScore = (score: number) => (score / 10).toFixed(1);

  // 获取场馆第一张图片
  const getFirstImage = (images: string) => {
    if (!images) return 'https://via.placeholder.com/400x300?text=场馆';
    return images.split(',')[0];
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 pb-24 md:pb-10">
      {/* Search Header */}
      <div className="flex justify-center mb-10">
        <div className="relative w-full max-w-2xl group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="输入场馆名称或地址..."
            className="w-full bg-white border border-gray-200 text-[#181c22] rounded-full py-3.5 pl-12 pr-28 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 shadow-sm transition-all text-sm"
          />
          <button
            onClick={handleSearch}
            className="absolute right-1 top-1 bottom-1 bg-blue-600 text-white rounded-full px-7 text-sm font-semibold hover:bg-blue-700 transition-all active:scale-95"
          >
            搜索
          </button>
        </div>
      </div>

      {/* Filter Tags */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
        <button
          onClick={() => handleTypeChange(null)}
          className={cn(
            'px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 border',
            activeType === null
              ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100'
              : 'bg-white border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600'
          )}
        >
          全部
        </button>
        {types.map((type) => (
          <button
            key={type.id}
            onClick={() => handleTypeChange(type.id)}
            className={cn(
              'px-6 py-2 rounded-full text-sm font-medium transition-all duration-200 border',
              activeType === type.id
                ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100'
                : 'bg-white border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600'
            )}
          >
            {type.name}
          </button>
        ))}
      </div>

      {/* Venue Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 size={32} className="animate-spin text-blue-500" />
          <span className="ml-3 text-gray-400 text-sm">加载中...</span>
        </div>
      ) : venues.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">暂无场馆数据</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((venue, idx) => (
            <motion.article
              key={venue.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group cursor-pointer"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={getFirstImage(venue.images)}
                  alt={venue.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              <div className="p-5 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-lexend font-bold text-lg text-[#181c22] group-hover:text-blue-600 transition-colors line-clamp-1">
                    {venue.name}
                  </h3>
                  <div className="text-red-500 font-bold whitespace-nowrap">
                    <span className="text-sm font-lexend">¥</span>
                    <span className="text-xl font-lexend">{venue.avgPrice}</span>
                    <span className="text-[10px] text-gray-400 font-normal ml-0.5">/场</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 mb-4 font-lexend">
                  <div className="flex text-orange-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        fill={i < Math.floor(venue.score / 10) ? 'currentColor' : 'none'}
                        className={i < Math.floor(venue.score / 10) ? '' : 'text-gray-200'}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-orange-500">{formatScore(venue.score)}</span>
                  <span className="text-[10px] text-gray-300 mx-1">|</span>
                  <span className="text-xs text-gray-500">{venue.area}</span>
                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <MapPin size={14} className="text-gray-300" />
                    <span className="line-clamp-1">{venue.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Clock size={14} className="text-gray-300" />
                    <span>{venue.openHours || '全天营业'}</span>
                    <span className="ml-auto text-gray-400">已售 {venue.sold} 次</span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-50">
                  <button
                    onClick={() => { setSelectedVenue(venue); setShowDetail(true); }}
                    className="w-full py-2.5 bg-blue-50 text-blue-600 font-lexend font-bold rounded-xl hover:bg-blue-600 hover:text-white transition-all duration-300 active:scale-[0.98]"
                  >
                    查看详情
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-center items-center mt-14 gap-3">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
          className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:border-blue-400 hover:text-blue-600 transition-colors disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm shadow-md shadow-blue-100">
            {page}
          </button>
          <span className="text-xs text-gray-400 font-medium">
            / {total > 0 ? Math.ceil(total / (activeType !== null || debouncedSearchText ? 5 : 10)) : 1} 页，共 {total} 个场馆
          </span>
        </div>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={venues.length < (activeType !== null || debouncedSearchText ? 5 : 10)}
          className="p-2 rounded-lg border border-gray-200 text-gray-400 hover:border-blue-400 hover:text-blue-600 transition-colors disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <VenueDetailModal venue={selectedVenue} open={showDetail} onClose={() => setShowDetail(false)} />
    </main>
  );
}
