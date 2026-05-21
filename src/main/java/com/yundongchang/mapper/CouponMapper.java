package com.yundongchang.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.yundongchang.entity.Coupon;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * <p>
 * 优惠券Mapper接口
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface CouponMapper extends BaseMapper<Coupon> {

    List<Coupon> queryCouponOfVenue(@Param("venueId") Long venueId);
}
