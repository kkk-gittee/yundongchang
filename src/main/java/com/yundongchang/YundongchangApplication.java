package com.yundongchang;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 云动场 - 智能场馆预订与运动社交平台
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@MapperScan("com.yundongchang.mapper")
@SpringBootApplication
public class YundongchangApplication {

    public static void main(String[] args) {
        SpringApplication.run(YundongchangApplication.class, args);
    }

}
