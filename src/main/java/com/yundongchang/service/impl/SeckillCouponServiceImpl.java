package com.yundongchang.service.impl;

import com.yundongchang.entity.SeckillCoupon;
import com.yundongchang.mapper.SeckillCouponMapper;
import com.yundongchang.service.ISeckillCouponService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;

import static com.yundongchang.utils.RedisConstants.SECKILL_STOCK_KEY;

/**
 * <p>
 * 秒杀优惠券服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Service
public class SeckillCouponServiceImpl extends ServiceImpl<SeckillCouponMapper, SeckillCoupon> implements ISeckillCouponService {

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Override
    public void syncStockToRedis(Long couponId, Integer stock) {
        String stockKey = SECKILL_STOCK_KEY + couponId;
        stringRedisTemplate.opsForValue().set(stockKey, stock.toString());
    }
}
