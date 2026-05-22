package com.yundongchang.service.impl;

import static com.yundongchang.utils.RedisConstants.SECKILL_STOCK_KEY;
import com.yundongchang.entity.CouponOrder;
import com.yundongchang.entity.SeckillCoupon;
import com.yundongchang.service.ICouponOrderService;
import com.yundongchang.service.ISeckillCouponService;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.concurrent.TimeUnit;

/**
 * 秒杀订单处理器
 * 独立的事务处理类，解决 CouponOrderServiceImpl 中 private 方法事务无效的问题
 */
@Slf4j
@Service
public class SeckillOrderProcessorService {

    @Resource
    private ICouponOrderService couponOrderService;

    @Resource
    private ISeckillCouponService seckillCouponService;

    @Resource
    private RedissonClient redissonClient;

    /**
     * 处理秒杀订单（带事务）
     * 从 CouponOrderServiceImpl 中提取出来，确保 @Transactional 生效
     */
    @Transactional
    public void processSeckillOrder(CouponOrder couponOrder) {
        Long userId = couponOrder.getUserId();
        Long couponId = couponOrder.getCouponId();

        RLock redisLock = redissonClient.getLock("lock:order:" + userId);
        boolean isLock;
        try {
            isLock = redisLock.tryLock(5, 10, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("获取锁被中断！userId={}", userId, e);
            return;
        }
        if (!isLock) {
            log.error("获取锁超时，不允许重复下单！userId={}", userId);
            return;
        }
        try {
            // 检查是否重复下单
            int count = couponOrderService.query()
                    .eq("user_id", userId)
                    .eq("coupon_id", couponId)
                    .count();
            if (count > 0) {
                log.error("不允许重复下单！userId={}, couponId={}", userId, couponId);
                return;
            }

            // 扣减数据库库存
            boolean success = seckillCouponService.update()
                    .setSql("stock = stock - 1")
                    .eq("coupon_id", couponId)
                    .gt("stock", 0)
                    .update();
            if (!success) {
                log.error("数据库库存不足！couponId={}", couponId);
                // 回滚 Redis 库存
                syncStockToRedis(couponId);
                return;
            }

            // 保存订单
            couponOrderService.save(couponOrder);
            log.info("秒杀订单创建成功！orderId={}, userId={}, couponId={}",
                    couponOrder.getId(), userId, couponId);
        } finally {
            redisLock.unlock();
        }
    }

    /**
     * 同步 Redis 库存与数据库库存
     * 当数据库扣库存失败时，回滚 Redis 库存
     */
    public void syncStockToRedis(Long couponId) {
        try {
            SeckillCoupon sc = seckillCouponService.getById(couponId);
            if (sc != null) {
                String stockKey = SECKILL_STOCK_KEY + couponId;
                // 直接用数据库的库存值覆盖 Redis
                seckillCouponService.syncStockToRedis(couponId, sc.getStock());
                log.info("同步库存到 Redis 成功！couponId={}, stock={}", couponId, sc.getStock());
            }
        } catch (Exception e) {
            log.error("同步库存到 Redis 失败！couponId={}", couponId, e);
        }
    }
}
