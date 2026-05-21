package com.yundongchang.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.Venue;
import com.yundongchang.mapper.VenueMapper;
import com.yundongchang.service.IVenueService;
import com.yundongchang.utils.CacheClient;
import com.yundongchang.utils.SystemConstants;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.GeoResult;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.redis.connection.RedisGeoCommands;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.domain.geo.GeoReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.*;
import java.util.concurrent.TimeUnit;

import static com.yundongchang.utils.RedisConstants.*;

/**
 * <p>
 * 场馆服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Service
public class VenueServiceImpl extends ServiceImpl<VenueMapper, Venue> implements IVenueService {


    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Resource
    private CacheClient cacheClient;

    @Override
    public Result queryById(Long id) {
        // 解决缓存穿透
        Venue venue = cacheClient
                .queryWithPassThrough(CACHE_VENUE_KEY, id, Venue.class, this::getById, CACHE_VENUE_TTL, TimeUnit.MINUTES);

        // 互斥锁解决缓存击穿
        // Venue venue = cacheClient
        //         .queryWithMutex(CACHE_VENUE_KEY, id, Venue.class, this::getById, CACHE_VENUE_TTL, TimeUnit.MINUTES);

        // 逻辑过期解决缓存击穿
        // Venue venue = cacheClient
        //         .queryWithLogicalExpire(CACHE_VENUE_KEY, id, Venue.class, this::getById, 20L, TimeUnit.SECONDS);

        if (venue == null) {
            return Result.fail("场馆不存在！");
        }
        // 7.返回
        return Result.ok(venue);
    }

    @Override
    @Transactional
    public Result update(Venue venue) {
        Long id = venue.getId();
        if (id == null) {
            return Result.fail("场馆id不能为空");
        }
        // 1.更新数据库
        updateById(venue);
        // 2.删除缓存
        stringRedisTemplate.delete(CACHE_VENUE_KEY + id);
        return Result.ok();
    }

    @Override
    public Result queryVenueByType(Integer typeId, Integer current, Double x, Double y) {
        // 1.判断是否需要根据坐标查询
        if (x == null || y == null) {
            // 不需要坐标查询，按数据库查询
            Page<Venue> page = query()
                    .eq("type_id", typeId)
                    .page(new Page<>(current, SystemConstants.DEFAULT_PAGE_SIZE));
            // 返回数据（包含总数）
            Map<String, Object> result = new HashMap<>();
            result.put("list", page.getRecords());
            result.put("total", page.getTotal());
            return Result.ok(result);
        }

        // 2.计算分页参数
        int from = (current - 1) * SystemConstants.DEFAULT_PAGE_SIZE;
        int end = current * SystemConstants.DEFAULT_PAGE_SIZE;

        // 3.查询redis、按照距离排序、分页。结果：venueId、distance
        String key = VENUE_GEO_KEY + typeId;
        GeoResults<RedisGeoCommands.GeoLocation<String>> results = stringRedisTemplate.opsForGeo() // GEOSEARCH key BYLONLAT x y BYRADIUS 10 WITHDISTANCE
                .search(
                        key,
                        GeoReference.fromCoordinate(x, y),
                        new Distance(5000),
                        RedisGeoCommands.GeoSearchCommandArgs.newGeoSearchArgs().includeDistance().limit(end)
                );
        // 4.解析出id
        if (results == null) {
            Map<String, Object> emptyResult = new HashMap<>();
            emptyResult.put("list", Collections.emptyList());
            emptyResult.put("total", 0);
            return Result.ok(emptyResult);
        }
        List<GeoResult<RedisGeoCommands.GeoLocation<String>>> list = results.getContent();
        if (list.size() <= from) {
            // 没有下一页了，结束
            Map<String, Object> emptyResult = new HashMap<>();
            emptyResult.put("list", Collections.emptyList());
            emptyResult.put("total", list.size());
            return Result.ok(emptyResult);
        }
        // 4.1.截取 from ~ end的部分
        List<Long> ids = new ArrayList<>(list.size());
        Map<String, Distance> distanceMap = new HashMap<>(list.size());
        list.stream().skip(from).forEach(result -> {
            // 4.2.获取店铺id
            String venueIdStr = result.getContent().getName();
            ids.add(Long.valueOf(venueIdStr));
            // 4.3.获取距离
            Distance distance = result.getDistance();
            distanceMap.put(venueIdStr, distance);
        });
        // 5.根据id查询场馆
        String idStr = StrUtil.join(",", ids);
        List<Venue> venues = query().in("id", ids).last("ORDER BY FIELD(id," + idStr + ")").list();
        for (Venue venue : venues) {
            Distance d = distanceMap.get(venue.getId().toString());
            if (d != null) {
                venue.setDistance(d.getValue());
            }
        }
        // 6.返回（包含总数）
        Map<String, Object> result = new HashMap<>();
        result.put("list", venues);
        result.put("total", list.size());
        return Result.ok(result);
    }
}
