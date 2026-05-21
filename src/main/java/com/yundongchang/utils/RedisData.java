package com.yundongchang.utils;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * Redis数据包装类，用于逻辑过期
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Data
public class RedisData {
    private LocalDateTime expireTime;
    private Object data;
}
