package com.yundongchang.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 场馆时段预约订单
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("t_venue_order")
public class VenueOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.INPUT)
    private Long id;

    private Long userId;

    private Long venueId;

    private Long couponOrderId;

    private LocalDate bookDate;

    private String bookSlot;

    /**
     * 1=已预约, 2=已使用, 3=已取消
     */
    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
