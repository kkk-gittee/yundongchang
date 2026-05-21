package com.yundongchang.controller;


import com.yundongchang.dto.Result;
import com.yundongchang.entity.Coupon;
import com.yundongchang.service.ICouponService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * <p>
 * 优惠券控制器
 * </p>
 *
 * @author yundongchang
 */
@RestController
@RequestMapping("/coupon")
public class CouponController {

    @Resource
    private ICouponService couponService;

    /**
     * 新增秒杀券
     * @param coupon 优惠券信息，包含秒杀信息
     * @return 优惠券id
     */
    @PostMapping("seckill")
    public Result addSeckillCoupon(@RequestBody Coupon coupon) {
        couponService.addSeckillCoupon(coupon);
        return Result.ok(coupon.getId());
    }

    /**
     * 新增普通券
     * @param coupon 优惠券信息
     * @return 优惠券id
     */
    @PostMapping
    public Result addCoupon(@RequestBody Coupon coupon) {
        couponService.save(coupon);
        return Result.ok(coupon.getId());
    }


    /**
     * 查询场馆的优惠券列表
     * @param venueId 场馆id
     * @return 优惠券列表
     */
    @GetMapping("/list/{venueId}")
    public Result queryCouponOfVenue(@PathVariable("venueId") Long venueId) {
       return couponService.queryCouponOfVenue(venueId);
    }
}
