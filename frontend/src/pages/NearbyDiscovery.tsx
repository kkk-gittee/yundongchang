import { Search, MapPin, Navigation, Plus, Minus, Star, PersonStanding, Waves, Footprints, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { getVenueTypes, getVenuesByType, VenueType, VenueItem, VenuePageResult } from '../api/venue';
import VenueDetailModal from '../components/VenueDetailModal';

export default function NearbyDiscovery() {
  const [types, setTypes] = useState<VenueType[]>([]);
  const [venues, setVenues] = useState<VenueItem[]>([]);
  const [activeType, setActiveType] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hoveredMarker, setHoveredMarker] = useState<number | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<VenueItem | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    getVenueTypes()
      .then((res) => setTypes(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const typeId = activeType || (types.length > 0 ? types[0].id : 1);
    if (!typeId) return;
    getVenuesByType(typeId, 1)
      .then((res) => {
        const data = res.data as VenuePageResult;
        setVenues(data?.list || (Array.isArray(data) ? data : []));
      })
      .catch(() => setVenues([]))
      .finally(() => setLoading(false));
  }, [activeType, types]);

  const nearbyVenues = venues.filter((v) => v.distance != null);

  const markers = [
    { id: 0, top: '30%', left: '45%', icon: PersonStanding, color: 'bg-blue-600' },
    { id: 1, top: '55%', left: '25%', icon: Footprints, color: 'bg-orange-500' },
    { id: 2, top: '75%', left: '70%', icon: Waves, color: 'bg-green-600' },
  ];

  const formatScore = (score: number) => (score / 10).toFixed(1);

  const getFirstImage = (images: string) => {
    if (!images) return 'https://via.placeholder.com/400x300?text=场馆';
    return images.split(',')[0];
  };

  return (
    <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-60px-80px)] md:h-[calc(100vh-60px)] overflow-hidden">
      {/* Map Side */}
      <section className="flex-1 relative bg-[#e0e2eb] hidden md:flex items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-4xl h-full relative rounded-[40px] border-[12px] border-[#2d3137] bg-white overflow-hidden shadow-2xl">
          {/* Simulated Map */}
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwo1R5IDYKufVCFKbm5ng2aqYrBu5ap_HA9S1Gwe9DA8VsPTHGAzVc6rElujB-rgD_hzmsDdMmd826mYUqnkGcsz7caB7-WdH8WA7NgWhKHj0Qp9789IUNdrC933xBol00M8VvO7lRqrnVbLWaEMwJlBRfo4Lclv8fx9aP_7NFH-OkM46ORY45FBr4OLQA_1U0cpvXEgSAURGPjMnBABMIOeI85x_FAnoxdo2tH01hwGZalWd8L3K4G_dPbUtCY2WzcZ24qLfNeruM"
            alt="Mobile Map"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-white/5 pointer-events-none" />

          {/* Markers */}
          {markers.map((marker) => {
            const venue = venues.find((v) => v.id === marker.id);
            return (
              <div
                key={marker.id}
                className={cn(
                  'absolute flex flex-col items-center group cursor-pointer transition-all duration-300',
                  hoveredMarker === marker.id ? 'scale-125 z-30' : 'scale-100 z-10'
                )}
                style={{ top: marker.top, left: marker.left }}
              >
                <div
                  className={cn(
                    'bg-white text-[#181c22] text-[10px] px-2 py-1 rounded-md shadow-lg mb-1 whitespace-nowrap border border-gray-100 font-medium transition-opacity',
                    hoveredMarker === marker.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  )}
                >
                  {venue?.name || '加载中'}
                </div>
                <div className={cn(marker.color, 'rounded-full p-1.5 shadow-md flex items-center justify-center text-white')}>
                  <marker.icon size={16} fill="currentColor" />
                </div>
                <div className={cn(marker.color.replace('bg-', 'text-'), 'w-2 h-2 rounded-full mt-1 animate-pulse')} />
              </div>
            );
          })}

          {/* Map Controls */}
          <div className="absolute right-6 bottom-8 flex flex-col gap-3">
            <button className="w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-blue-600 transition-colors">
              <Navigation size={20} />
            </button>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg flex flex-col overflow-hidden">
              <button className="w-12 h-12 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-blue-600 border-b border-gray-100">
                <Plus size={20} />
              </button>
              <button className="w-12 h-12 flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-blue-600">
                <Minus size={20} />
              </button>
            </div>
          </div>

          {/* iPhone Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-[#2d3137] rounded-b-2xl" />
        </div>
      </section>

      {/* List Side */}
      <section className="w-full lg:w-[480px] xl:w-[560px] bg-white flex flex-col h-full shadow-[-4px_0_16px_rgba(0,0,0,0.03)] z-20">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="text-blue-600" fill="currentColor" size={24} />
            <h2 className="text-xl font-bold font-lexend">附近场馆</h2>
            <span className="text-xs text-gray-500 ml-2">发现你周边的热门运动地点</span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {types.map((type, i) => (
              <button
                key={type.id}
                onClick={() => setActiveType(type.id)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border',
                  (activeType === type.id || (activeType === null && i === 0))
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-600'
                )}
              >
                {type.name}
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center mt-4">
            <span className="text-xs text-gray-400">找到 {venues.length} 个场馆</span>
            <button
              onClick={() => alert('已按距离排序')}
              className="flex items-center gap-1 text-blue-600 text-sm font-medium hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              <Search size={14} className="rotate-90" /> 距离最近
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 size={28} className="animate-spin text-blue-500" />
            </div>
          ) : venues.length === 0 ? (
            <div className="text-center py-20 text-gray-400 text-sm">暂无场馆数据</div>
          ) : (
            venues.map((venue) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onMouseEnter={() => setHoveredMarker(venue.id)}
                onMouseLeave={() => setHoveredMarker(null)}
                className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border border-transparent hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group"
              >
                <img
                  src={getFirstImage(venue.images)}
                  alt={venue.name}
                  className="w-28 h-28 rounded-xl object-cover flex-shrink-0 border border-gray-100"
                />
                <div className="flex flex-col justify-between flex-grow">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-lexend font-bold text-[#181c22] group-hover:text-blue-600 transition-colors">
                        {venue.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-orange-50 text-orange-500 px-1.5 py-0.5 rounded text-[10px] font-bold">
                        <Star size={10} fill="currentColor" /> {formatScore(venue.score)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400 text-xs mb-2">
                      <MapPin size={12} /> <span className="line-clamp-1">{venue.address}</span>
                    </div>
                  </div>

                  <div className="flex items-end justify-between mt-auto">
                    <div className="flex flex-col gap-1">
                      {venue.distance != null && (
                        <div className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Navigation size={10} /> 距离 {(venue.distance / 1000).toFixed(1)}km
                        </div>
                      )}
                      <div className="text-lg font-bold text-red-500 font-lexend mt-1">
                        ¥{venue.avgPrice}
                        <span className="text-[10px] font-normal text-gray-400 ml-1">/场</span>
                      </div>
                    </div>
                    <button
                      onClick={() => { setSelectedVenue(venue); setShowDetail(true); }}
                      className="bg-blue-600 text-white text-sm px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition-all active:scale-95"
                    >
                      预订
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}

          <div className="flex justify-center pt-2 pb-6">
            <button
              onClick={() => alert('已显示全部附近场馆')}
              className="px-6 py-2 border border-blue-200 text-blue-600 rounded-full text-sm font-medium hover:bg-blue-50 transition-colors"
            >
              加载更多场馆
            </button>
          </div>
        </div>
      </section>
      <VenueDetailModal venue={selectedVenue} open={showDetail} onClose={() => setShowDetail(false)} />
    </div>
  );
}
