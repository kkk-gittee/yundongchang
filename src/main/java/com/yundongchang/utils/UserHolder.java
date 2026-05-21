package com.yundongchang.utils;

import com.yundongchang.dto.UserDTO;

/**
 * 用户持有者，基于ThreadLocal实现
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public class UserHolder {
    private static final ThreadLocal<UserDTO> tl = new ThreadLocal<>();

    public static void saveUser(UserDTO user){
        tl.set(user);
    }

    public static UserDTO getUser(){
        return tl.get();
    }

    public static void removeUser(){
        tl.remove();
    }
}
