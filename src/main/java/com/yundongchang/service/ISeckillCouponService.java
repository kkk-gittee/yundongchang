package com.yundongchang.service;

import com.yundongchang.entity.SeckillCoupon;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 秒杀优惠券服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface ISeckillCouponService extends IService<SeckillCoupon> {

    /**
     * 同步库存到 Redis
     * 当数据库扣库存失败时，用于回滚 Redis 库存
     */
    void syncStockToRedis(Long couponId, Integer stock);
}
