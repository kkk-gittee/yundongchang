package com.yundongchang.controller;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.PostComment;
import com.yundongchang.service.IPostCommentService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * 动态评论控制器
 */
@RestController
@RequestMapping("/post-comments")
public class PostCommentController {

    @Resource
    private IPostCommentService postCommentService;

    @PostMapping
    public Result addComment(@RequestBody PostComment comment) {
        return postCommentService.addComment(comment);
    }

    @GetMapping("/of/post/{postId}")
    public Result queryCommentsByPostId(
            @PathVariable("postId") Long postId,
            @RequestParam(value = "current", defaultValue = "1") Integer current) {
        return postCommentService.queryCommentsByPostId(postId, current);
    }

    @DeleteMapping("/{id}")
    public Result deleteComment(@PathVariable("id") Long id) {
        return postCommentService.deleteComment(id);
    }
}
