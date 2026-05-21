package com.yundongchang.service.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.CouponOrder;
import com.yundongchang.mapper.CouponOrderMapper;
import com.yundongchang.service.ISeckillCouponService;
import com.yundongchang.service.ICouponOrderService;
import com.yundongchang.utils.RedisIdWorker;
import com.yundongchang.utils.UserHolder;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import javax.annotation.Resource;
import java.util.Collections;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * <p>
 * 优惠券订单服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Slf4j
@Service
public class CouponOrderServiceImpl extends ServiceImpl<CouponOrderMapper, CouponOrder> implements ICouponOrderService {

    @Resource
    private ISeckillCouponService seckillCouponService;

    @Resource
    private SeckillOrderProcessorService seckillOrderProcessorService;

    @Resource
    private RedisIdWorker redisIdWorker;
    @Resource
    private RedissonClient redissonClient;
    @Resource
    private StringRedisTemplate stringRedisTemplate;

    private static final DefaultRedisScript<Long> SECKILL_SCRIPT;

    static {
        SECKILL_SCRIPT = new DefaultRedisScript<>();
        SECKILL_SCRIPT.setLocation(new ClassPathResource("seckill.lua"));
        SECKILL_SCRIPT.setResultType(Long.class);
    }

    private BlockingQueue<CouponOrder> orderTasks = new ArrayBlockingQueue<>(1024 * 1024);

    private static final ExecutorService SECKILL_ORDER_EXECUTOR = Executors.newSingleThreadExecutor();

    @PostConstruct
    private void init() {
        SECKILL_ORDER_EXECUTOR.submit(new CouponOrderHandler());
    }

    private class CouponOrderHandler implements Runnable {
        @Override
        public void run() {
            while (true) {
                try {
                    CouponOrder couponOrder = orderTasks.take();
                    // 使用独立的事务处理服务
                    seckillOrderProcessorService.processSeckillOrder(couponOrder);
                } catch (Exception e) {
                    log.error("处理订单异常", e);
                }
            }
        }
    }

    @Override
    public Result seckillCoupon(Long couponId) {
        Long userId = UserHolder.getUser().getId();
        long orderId = redisIdWorker.nextId("order");
        // 传递 3 个参数：voucherId, userId, orderId
        Long result = stringRedisTemplate.execute(
                SECKILL_SCRIPT,
                Collections.emptyList(),
                couponId.toString(), userId.toString(), String.valueOf(orderId)
        );
        if (result == null) {
            return Result.fail("系统异常，请重试");
        }
        int r = result.intValue();
        if (r != 0) {
            return Result.fail(r == 1 ? "库存不足" : "不能重复下单");
        }
        CouponOrder couponOrder = new CouponOrder();
        couponOrder.setId(orderId);
        couponOrder.setUserId(userId);
        couponOrder.setCouponId(couponId);
        orderTasks.add(couponOrder);
        return Result.ok(orderId);
    }

    @Override
    @Transactional
    public Result purchaseCoupon(Long couponId) {
        Long userId = UserHolder.getUser().getId();
        int count = query().eq("user_id", userId).eq("coupon_id", couponId).count();
        if (count > 0) {
            return Result.fail("您已购买过此优惠券");
        }
        CouponOrder couponOrder = new CouponOrder();
        couponOrder.setId(redisIdWorker.nextId("order"));
        couponOrder.setUserId(userId);
        couponOrder.setCouponId(couponId);
        couponOrder.setStatus(1);
        save(couponOrder);
        return Result.ok(couponOrder.getId());
    }

    @Override
    public Result queryMyOrders(Integer current) {
        Long userId = UserHolder.getUser().getId();
        Page<CouponOrder> page = query()
                .eq("user_id", userId)
                .orderByDesc("create_time")
                .page(new Page<>(current, 10));
        return Result.ok(page.getRecords());
    }
}
