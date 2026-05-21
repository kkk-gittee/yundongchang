package com.yundongchang.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.SeckillCoupon;
import com.yundongchang.entity.Coupon;
import com.yundongchang.mapper.CouponMapper;
import com.yundongchang.service.ISeckillCouponService;
import com.yundongchang.service.ICouponService;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.util.List;

import static com.yundongchang.utils.RedisConstants.SECKILL_STOCK_KEY;

/**
 * <p>
 * 优惠券服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Service
public class CouponServiceImpl extends ServiceImpl<CouponMapper, Coupon> implements ICouponService {

    @Resource
    private ISeckillCouponService seckillCouponService;
    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Override
    public Result queryCouponOfVenue(Long venueId) {
        // 查询优惠券信息
        List<Coupon> coupons = getBaseMapper().queryCouponOfVenue(venueId);
        // 返回结果
        return Result.ok(coupons);
    }

    @Override
    @Transactional
    public void addSeckillCoupon(Coupon coupon) {
        // 保存优惠券
        save(coupon);
        // 保存秒杀信息
        SeckillCoupon seckillCoupon = new SeckillCoupon();
        seckillCoupon.setCouponId(coupon.getId());
        seckillCoupon.setStock(coupon.getStock());
        seckillCoupon.setBeginTime(coupon.getBeginTime());
        seckillCoupon.setEndTime(coupon.getEndTime());
        seckillCouponService.save(seckillCoupon);
        // 保存秒杀库存到Redis中
        stringRedisTemplate.opsForValue().set(SECKILL_STOCK_KEY + coupon.getId(), coupon.getStock().toString());
    }
}
