package com.yundongchang.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.VenueOrder;

public interface IVenueOrderService extends IService<VenueOrder> {

    Result querySlots(Long venueId, String date);

    Result createVenueOrder(Long venueId, Long couponOrderId, String date, String slot);

    Result queryMyVenueOrders(Integer current);

    Result cancelVenueOrder(Long orderId);

    Result queryMyCouponsForVenue(Long venueId);
}
