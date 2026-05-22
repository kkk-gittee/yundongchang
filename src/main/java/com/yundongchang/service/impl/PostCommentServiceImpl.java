package com.yundongchang.service.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.yundongchang.dto.Result;
import com.yundongchang.dto.UserDTO;
import com.yundongchang.entity.PostComment;
import com.yundongchang.entity.SportPost;
import com.yundongchang.entity.User;
import com.yundongchang.mapper.PostCommentMapper;
import com.yundongchang.service.IPostCommentService;
import com.yundongchang.service.ISportPostService;
import com.yundongchang.service.IUserService;
import com.yundongchang.utils.SystemConstants;
import com.yundongchang.utils.UserHolder;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 动态评论服务实现类
 */
@Service
public class PostCommentServiceImpl extends ServiceImpl<PostCommentMapper, PostComment> implements IPostCommentService {

    @Resource
    private ISportPostService sportPostService;

    @Resource
    private IUserService userService;

    @Override
    @Transactional
    public Result addComment(PostComment comment) {
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return Result.fail("请先登录");
        }
        // 设置用户id
        comment.setUserId(user.getId());
        // 设置状态为正常
        comment.setStatus(0);
        comment.setLiked(0);
        // 如果是一级评论
        if (comment.getParentId() == null) {
            comment.setParentId(0L);
        }
        if (comment.getAnswerId() == null) {
            comment.setAnswerId(0L);
        }
        comment.setCreateTime(LocalDateTime.now());
        comment.setUpdateTime(LocalDateTime.now());
        // 保存评论
        save(comment);
        // 更新动态的评论数
        sportPostService.update().setSql("comments = comments + 1").eq("id", comment.getPostId()).update();
        return Result.ok(comment.getId());
    }

    @Override
    public Result queryCommentsByPostId(Long postId, Integer current) {
        // 查询一级评论
        Page<PostComment> page = query()
                .eq("post_id", postId)
                .eq("parent_id", 0)
                .orderByDesc("create_time")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        List<PostComment> records = page.getRecords();

        // 批量填充用户信息（解决 N+1 查询问题）
        batchFillUserInfo(records);

        return Result.ok(records);
    }

    /**
     * 批量填充用户信息
     */
    private void batchFillUserInfo(List<PostComment> comments) {
        if (comments == null || comments.isEmpty()) {
            return;
        }
        // 1. 收集所有用户 ID
        List<Long> userIds = comments.stream()
                .map(PostComment::getUserId)
                .distinct()
                .collect(Collectors.toList());
        // 2. 批量查询用户
        Map<Long, User> userMap = userService.listByIds(userIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));
        // 3. 填充用户信息
        comments.forEach(comment -> {
            User user = userMap.get(comment.getUserId());
            if (user != null) {
                comment.setUserName(user.getNickName());
                comment.setUserIcon(user.getIcon());
            }
        });
    }

    @Override
    @Transactional
    public Result deleteComment(Long id) {
        PostComment comment = getById(id);
        if (comment == null) {
            return Result.fail("评论不存在");
        }
        UserDTO user = UserHolder.getUser();
        if (user == null || !user.getId().equals(comment.getUserId())) {
            return Result.fail("无权删除");
        }
        removeById(id);
        // 更新动态的评论数（确保不会减为负数）
        sportPostService.update().setSql("comments = GREATEST(comments - 1, 0)").eq("id", comment.getPostId()).update();
        return Result.ok();
    }
}
