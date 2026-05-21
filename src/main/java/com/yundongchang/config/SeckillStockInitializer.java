package com.yundongchang.config;

import com.yundongchang.entity.SeckillCoupon;
import com.yundongchang.service.ISeckillCouponService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import javax.annotation.Resource;
import java.util.List;

import static com.yundongchang.utils.RedisConstants.SECKILL_STOCK_KEY;

/**
 * 启动时将秒杀库存加载到Redis
 */
@Slf4j
@Component
public class SeckillStockInitializer {

    @Resource
    private ISeckillCouponService seckillCouponService;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @PostConstruct
    public void initSeckillStock() {
        List<SeckillCoupon> coupons = seckillCouponService.list();
        for (SeckillCoupon coupon : coupons) {
            String key = SECKILL_STOCK_KEY + coupon.getCouponId();
            // 只在key不存在时设置，避免覆盖已有的库存
            Boolean absent = stringRedisTemplate.opsForValue().setIfAbsent(key, coupon.getStock().toString());
            if (Boolean.TRUE.equals(absent)) {
                log.info("初始化秒杀库存: couponId={}, stock={}", coupon.getCouponId(), coupon.getStock());
            }
        }
    }
}
