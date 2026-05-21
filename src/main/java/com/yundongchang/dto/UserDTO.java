package com.yundongchang.dto;

import lombok.Data;

/**
 * 用户数据传输对象
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Data
public class UserDTO {
    private Long id;
    private String nickName;
    private String icon;
}
