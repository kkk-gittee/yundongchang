package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.Follow;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 关注服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface IFollowService extends IService<Follow> {

    Result follow(Long followUserId, Boolean isFollow);

    Result isFollow(Long followUserId);

    Result followCommons(Long id);

    Result queryMyFollows();
}
