package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.CouponOrder;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 优惠券订单服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface ICouponOrderService extends IService<CouponOrder> {

    Result seckillCoupon(Long couponId);

    Result purchaseCoupon(Long couponId);

    Result queryMyOrders(Integer current);
}
