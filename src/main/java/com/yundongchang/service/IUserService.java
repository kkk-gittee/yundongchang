package com.yundongchang.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.yundongchang.dto.LoginFormDTO;
import com.yundongchang.dto.Result;
import com.yundongchang.entity.User;

import javax.servlet.http.HttpSession;

/**
 * <p>
 * 用户服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface IUserService extends IService<User> {

    Result sendCode(String phone, HttpSession session);

    Result login(LoginFormDTO loginForm, HttpSession session);

    Result sign();

    Result signCount();

    Result isSignedToday();

}
