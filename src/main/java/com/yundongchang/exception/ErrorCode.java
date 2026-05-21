package com.yundongchang.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 错误码枚举
 */
@Getter
@AllArgsConstructor
public enum ErrorCode {

    // 通用错误码
    SUCCESS(200, "操作成功"),
    PARAM_ERROR(400, "参数错误"),
    UNAUTHORIZED(401, "未登录或登录已过期"),
    FORBIDDEN(403, "没有权限"),
    NOT_FOUND(404, "资源不存在"),
    CONFLICT(409, "数据冲突"),
    SERVER_ERROR(500, "服务器内部错误"),

    // 用户相关错误码
    USER_NOT_FOUND(10001, "用户不存在"),
    USER_ALREADY_EXISTS(10002, "用户已存在"),
    CODE_ERROR(10003, "验证码错误"),
    CODE_EXPIRED(10004, "验证码已过期"),
    PASSWORD_ERROR(10005, "密码错误"),

    // 场馆相关错误码
    VENUE_NOT_FOUND(20001, "场馆不存在"),
    VENUE_SLOT_FULL(20002, "该时段已满"),
    VENUE_SLOT_FORMAT_ERROR(20003, "时段格式错误"),
    VENUE_ALREADY_BOOKED(20004, "您已预约此时段"),

    // 秒杀相关错误码
    SECKILL_STOCK_LIMIT(30001, "库存不足"),
    SECKILL_DUPLICATE_ORDER(30002, "不能重复下单"),
    SECKILL_ORDER_FAILED(30003, "下单失败，请重试"),

    // 优惠券相关错误码
    COUPON_NOT_FOUND(40001, "优惠券不存在"),
    COUPON_ALREADY_USED(40002, "优惠券已使用"),
    COUPON_NOT_BELONG_TO_USER(40003, "优惠券不属于当前用户"),

    // 动态相关错误码
    POST_NOT_FOUND(50001, "动态不存在"),
    POST_DELETE_FAILED(50002, "删除动态失败"),
    POST_LIKE_FAILED(50003, "点赞失败"),

    // 评论相关错误码
    COMMENT_NOT_FOUND(60001, "评论不存在"),
    COMMENT_DELETE_FAILED(60002, "删除评论失败"),

    // 关注相关错误码
    FOLLOW_SELF_NOT_ALLOWED(70001, "不能关注自己"),
    FOLLOW_ALREADY_EXISTS(70002, "已经关注了该用户"),

    // 文件上传相关错误码
    FILE_UPLOAD_FAILED(80001, "文件上传失败"),
    FILE_TYPE_NOT_ALLOWED(80002, "文件类型不允许"),
    FILE_SIZE_EXCEEDED(80003, "文件大小超出限制");

    private final int code;
    private final String message;
}
