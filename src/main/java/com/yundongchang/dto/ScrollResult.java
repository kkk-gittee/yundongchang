package com.yundongchang.dto;

import lombok.Data;

import java.util.List;

/**
 * 滚动分页结果
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Data
public class ScrollResult {
    private List<?> list;
    private Long minTime;
    private Integer offset;
}
