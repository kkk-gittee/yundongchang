package com.yundongchang.service.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.CouponOrder;
import com.yundongchang.entity.Venue;
import com.yundongchang.entity.VenueOrder;
import com.yundongchang.mapper.VenueOrderMapper;
import com.yundongchang.service.ICouponOrderService;
import com.yundongchang.service.ICouponService;
import com.yundongchang.service.IVenueOrderService;
import com.yundongchang.service.IVenueService;
import com.yundongchang.utils.RedisIdWorker;
import com.yundongchang.utils.UserHolder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

import static com.yundongchang.utils.RedisConstants.VENUE_SLOT_KEY;

@Slf4j
@Service
public class VenueOrderServiceImpl extends ServiceImpl<VenueOrderMapper, VenueOrder> implements IVenueOrderService {

    private static final DefaultRedisScript<Long> VENUE_SLOT_SCRIPT;

    static {
        VENUE_SLOT_SCRIPT = new DefaultRedisScript<>();
        VENUE_SLOT_SCRIPT.setLocation(new ClassPathResource("venue_slot_book.lua"));
        VENUE_SLOT_SCRIPT.setResultType(Long.class);
    }

    @Resource
    private IVenueService venueService;

    @Resource
    private ICouponOrderService couponOrderService;

    @Resource
    private ICouponService couponService;

    @Resource
    private RedisIdWorker redisIdWorker;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Override
    public Result querySlots(Long venueId, String date) {
        // 1. 查场馆信息
        Venue venue = venueService.getById(venueId);
        if (venue == null) {
            return Result.fail("场馆不存在");
        }

        // 2. 解析营业时间，生成时段列表
        String openHours = venue.getOpenHours();
        if (openHours == null || !openHours.contains("-")) {
            return Result.fail("场馆未设置营业时间");
        }
        String[] parts = openHours.split("-");
        int startHour = Integer.parseInt(parts[0].split(":")[0]);
        int endHour = Integer.parseInt(parts[1].split(":")[0]);

        List<Map<String, Object>> slots = new ArrayList<>();
        int capacity = venue.getCapacity() != null ? venue.getCapacity() : 10;

        // 3. 从 Redis 读取每个时段的已预约人数
        String slotKey = VENUE_SLOT_KEY + venueId + ":" + date;
        Map<Object, Object> bookedMap = stringRedisTemplate.opsForHash().entries(slotKey);

        for (int h = startHour; h < endHour; h++) {
            String slot = String.format("%02d:00-%02d:00", h, h + 1);
            int booked = 0;
            Object bookedVal = bookedMap.get(slot);
            if (bookedVal != null) {
                try {
                    booked = Integer.parseInt(bookedVal.toString());
                } catch (NumberFormatException ignored) {}
            }
            int available = Math.max(0, capacity - booked);

            Map<String, Object> slotInfo = new HashMap<>();
            slotInfo.put("slot", slot);
            slotInfo.put("booked", booked);
            slotInfo.put("capacity", capacity);
            slotInfo.put("available", available);
            slots.add(slotInfo);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("venueId", venueId);
        result.put("date", date);
        result.put("capacity", capacity);
        result.put("venueName", venue.getName());
        result.put("slots", slots);

        return Result.ok(result);
    }

    @Override
    @Transactional
    public Result createVenueOrder(Long venueId, Long couponOrderId, String date, String slot) {
        Long userId = UserHolder.getUser().getId();

        // 1. 校验场馆
        Venue venue = venueService.getById(venueId);
        if (venue == null) {
            return Result.fail("场馆不存在");
        }

        // 2. 校验时段格式
        if (slot == null || !slot.matches("\\d{2}:00-\\d{2}:00")) {
            return Result.fail("时段格式错误");
        }

        // 3. 校验是否已预约同时段
        long duplicateCount = query()
                .eq("user_id", userId)
                .eq("venue_id", venueId)
                .eq("book_date", date)
                .eq("book_slot", slot)
                .ne("status", 3) // 排除已取消的
                .count();
        if (duplicateCount > 0) {
            return Result.fail("您已预约此时段，请选择其他时段");
        }

        // 4. 校验优惠券订单（如果提供了）
        if (couponOrderId != null) {
            CouponOrder couponOrder = couponOrderService.getById(couponOrderId);
            if (couponOrder == null) {
                return Result.fail("优惠券订单不存在");
            }
            if (!couponOrder.getUserId().equals(userId)) {
                return Result.fail("优惠券不属于当前用户");
            }
            // status=1 未支付 或 2 已支付 都可以使用；3已核销表示已用过
            if (couponOrder.getStatus() != null && couponOrder.getStatus() == 3) {
                return Result.fail("该优惠券已使用");
            }
        }

        // 4. Redis 原子检查容量并递增（使用 Lua 脚本保证原子性）
        String slotKey = VENUE_SLOT_KEY + venueId + ":" + date;
        int capacity = venue.getCapacity() != null ? venue.getCapacity() : 10;
        Long result = stringRedisTemplate.execute(
                VENUE_SLOT_SCRIPT,
                Collections.singletonList(slotKey),
                slot,
                String.valueOf(capacity)
        );

        if (result == null || result.equals(-1L)) {
            return Result.fail("该时段已满，请选择其他时段");
        }

        // 5. 创建预约订单
        VenueOrder order = new VenueOrder();
        order.setId(redisIdWorker.nextId("venue_order"));
        order.setUserId(userId);
        order.setVenueId(venueId);
        order.setCouponOrderId(couponOrderId);
        order.setBookDate(LocalDate.parse(date));
        order.setBookSlot(slot);
        order.setStatus(1);
        order.setCreateTime(LocalDateTime.now());
        order.setUpdateTime(LocalDateTime.now());
        save(order);

        // 6. 如果使用了优惠券，更新优惠券订单状态为已核销
        if (couponOrderId != null) {
            couponOrderService.update()
                    .eq("id", couponOrderId)
                    .set("status", 3)
                    .set("use_time", LocalDateTime.now())
                    .update();
        }

        // 7. 更新场馆售出数量
        venueService.update()
                .setSql("sold = sold + 1")
                .eq("id", venueId)
                .update();

        return Result.ok(order.getId());
    }

    @Override
    public Result queryMyVenueOrders(Integer current) {
        Long userId = UserHolder.getUser().getId();
        Page<VenueOrder> page = query()
                .eq("user_id", userId)
                .orderByDesc("create_time")
                .page(new Page<>(current, 10));
        return Result.ok(page.getRecords());
    }

    @Override
    @Transactional
    public Result cancelVenueOrder(Long orderId) {
        Long userId = UserHolder.getUser().getId();

        VenueOrder order = getById(orderId);
        if (order == null) {
            return Result.fail("订单不存在");
        }
        if (!order.getUserId().equals(userId)) {
            return Result.fail("无权操作");
        }
        if (order.getStatus() != 1) {
            return Result.fail("当前状态不可取消");
        }

        // 1. 更新状态为已取消
        update()
                .eq("id", orderId)
                .set("status", 3)
                .set("update_time", LocalDateTime.now())
                .update();

        // 2. Redis 释放名额（确保不会减为负数）
        String slotKey = VENUE_SLOT_KEY + order.getVenueId() + ":" + order.getBookDate().toString();
        Long booked = stringRedisTemplate.opsForHash().increment(slotKey, order.getBookSlot(), -1);
        if (booked != null && booked < 0) {
            stringRedisTemplate.opsForHash().increment(slotKey, order.getBookSlot(), 1);
        }

        // 3. 更新场馆售出数量
        venueService.update()
                .setSql("sold = GREATEST(sold - 1, 0)")
                .eq("id", order.getVenueId())
                .update();

        // 4. 恢复优惠券状态（如果使用了）
        if (order.getCouponOrderId() != null) {
            couponOrderService.update()
                    .eq("id", order.getCouponOrderId())
                    .set("status", 1)
                    .set("use_time", null)
                    .update();
        }

        return Result.ok();
    }

    @Override
    public Result queryMyCouponsForVenue(Long venueId) {
        Long userId = UserHolder.getUser().getId();
        // 查询当前用户已购买的、未核销的、且属于该场馆的优惠券订单
        // 1. 先查询该场馆的优惠券 ID 列表
        List<Long> couponIds = couponService.query()
                .eq("venue_id", venueId)
                .select("id")
                .list()
                .stream()
                .map(c -> c.getId())
                .collect(Collectors.toList());

        if (couponIds.isEmpty()) {
            return Result.ok(Collections.emptyList());
        }

        // 2. 查询用户在这些优惠券中的订单
        List<CouponOrder> orders = couponOrderService.query()
                .eq("user_id", userId)
                .eq("status", 1)
                .in("coupon_id", couponIds)
                .list();

        List<Map<String, Object>> result = new ArrayList<>();
        for (CouponOrder co : orders) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", co.getId());
            item.put("couponId", co.getCouponId());
            item.put("createTime", co.getCreateTime());
            item.put("status", co.getStatus());
            result.add(item);
        }

        return Result.ok(result);
    }
}
