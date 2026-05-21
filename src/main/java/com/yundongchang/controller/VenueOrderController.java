package com.yundongchang.controller;

import com.yundongchang.dto.Result;
import com.yundongchang.dto.VenueOrderCreateDTO;
import com.yundongchang.service.IVenueOrderService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.Map;

/**
 * 场馆预约控制器
 */
@Api(tags = "场馆预约管理")
@RestController
@RequestMapping("/venue-order")
public class VenueOrderController {

    @Resource
    private IVenueOrderService venueOrderService;

    @ApiOperation("查询场馆时段")
    @GetMapping("/slots")
    public Result querySlots(
            @ApiParam(value = "场馆ID", required = true) @RequestParam("venueId") Long venueId,
            @ApiParam(value = "日期（yyyy-MM-dd）", required = true) @RequestParam("date") String date
    ) {
        return venueOrderService.querySlots(venueId, date);
    }

    @ApiOperation("创建场馆预约")
    @PostMapping("/book")
    public Result createVenueOrder(@ApiParam(value = "预约信息", required = true) @RequestBody @Valid VenueOrderCreateDTO dto) {
        return venueOrderService.createVenueOrder(
                dto.getVenueId(),
                dto.getCouponOrderId(),
                dto.getDate(),
                dto.getSlot()
        );
    }

    @ApiOperation("查询我的预约订单")
    @GetMapping("/my")
    public Result queryMyVenueOrders(
            @ApiParam(value = "页码") @RequestParam(value = "current", defaultValue = "1") Integer current
    ) {
        return venueOrderService.queryMyVenueOrders(current);
    }

    @ApiOperation("取消预约")
    @PutMapping("/cancel/{id}")
    public Result cancelVenueOrder(
            @ApiParam(value = "订单ID", required = true) @PathVariable("id") Long orderId
    ) {
        return venueOrderService.cancelVenueOrder(orderId);
    }

    @ApiOperation("查询我的优惠券（指定场馆）")
    @GetMapping("/my-coupons")
    public Result queryMyCouponsForVenue(
            @ApiParam(value = "场馆ID", required = true) @RequestParam("venueId") Long venueId
    ) {
        return venueOrderService.queryMyCouponsForVenue(venueId);
    }
}
