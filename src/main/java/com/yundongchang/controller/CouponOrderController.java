package com.yundongchang.controller;


import com.yundongchang.dto.Result;
import com.yundongchang.service.ICouponOrderService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * <p>
 * 优惠券订单控制器
 * </p>
 *
 * @author yundongchang
 */
@RestController
@RequestMapping("/coupon-order")
public class CouponOrderController {

    @Resource
    private ICouponOrderService couponOrderService;

    @PostMapping("seckill/{id}")
    public Result seckillCoupon(@PathVariable("id") Long couponId) {
        return couponOrderService.seckillCoupon(couponId);
    }

    @PostMapping("purchase/{id}")
    public Result purchaseCoupon(@PathVariable("id") Long couponId) {
        return couponOrderService.purchaseCoupon(couponId);
    }

    @GetMapping("/my")
    public Result queryMyOrders(@RequestParam(value = "current", defaultValue = "1") Integer current) {
        return couponOrderService.queryMyOrders(current);
    }
}
