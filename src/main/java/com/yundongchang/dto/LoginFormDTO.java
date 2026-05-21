package com.yundongchang.dto;

import lombok.Data;

/**
 * 登录表单数据传输对象
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Data
public class LoginFormDTO {
    private String phone;
    private String code;
    private String password;
}
