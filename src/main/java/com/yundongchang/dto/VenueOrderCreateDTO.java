package com.yundongchang.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Pattern;

/**
 * 场馆预约创建 DTO
 */
@Data
public class VenueOrderCreateDTO {

    /**
     * 场馆 ID
     */
    @NotNull(message = "场馆ID不能为空")
    private Long venueId;

    /**
     * 优惠券订单 ID（可选）
     */
    private Long couponOrderId;

    /**
     * 预约日期（格式：yyyy-MM-dd）
     */
    @NotBlank(message = "日期不能为空")
    @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}", message = "日期格式错误，应为 yyyy-MM-dd")
    private String date;

    /**
     * 预约时段（格式：HH:00-HH:00）
     */
    @NotBlank(message = "时段不能为空")
    @Pattern(regexp = "\\d{2}:00-\\d{2}:00", message = "时段格式错误，应为 HH:00-HH:00")
    private String slot;
}
