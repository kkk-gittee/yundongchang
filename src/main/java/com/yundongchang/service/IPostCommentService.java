package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.PostComment;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * 动态评论服务类
 */
public interface IPostCommentService extends IService<PostComment> {

    Result addComment(PostComment comment);

    Result queryCommentsByPostId(Long postId, Integer current);

    Result deleteComment(Long id);
}
