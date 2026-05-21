package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.Coupon;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 优惠券服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface ICouponService extends IService<Coupon> {

    Result queryCouponOfVenue(Long venueId);

    void addSeckillCoupon(Coupon coupon);
}
