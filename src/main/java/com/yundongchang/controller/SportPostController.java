package com.yundongchang.controller;


import com.yundongchang.dto.Result;
import com.yundongchang.entity.SportPost;
import com.yundongchang.service.ISportPostService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

/**
 * <p>
 * 运动动态控制器
 * </p>
 *
 * @author yundongchang
 */
@Slf4j
@RestController
@RequestMapping("/sport-post")
public class SportPostController {

    @Resource
    private ISportPostService sportPostService;

    @PostMapping
    public Result saveSportPost(@RequestBody SportPost sportPost) {
        log.info("收到动态数据: title={}, content={}, images={}, venueId={}", sportPost.getTitle(), sportPost.getContent(), sportPost.getImages(), sportPost.getVenueId());
        try {
            return sportPostService.saveSportPost(sportPost);
        } catch (Exception e) {
            log.error("保存动态异常", e);
            throw e;
        }
    }

    @PutMapping("/like/{id}")
    public Result likeSportPost(@PathVariable("id") Long id) {
        return sportPostService.likeSportPost(id);
    }

    @DeleteMapping("/{id}")
    public Result deleteSportPost(@PathVariable("id") Long id) {
        return sportPostService.deleteSportPost(id);
    }

    @GetMapping("/of/me")
    public Result queryMySportPost(@RequestParam(value = "current", defaultValue = "1") Integer current) {
        return sportPostService.queryMySportPost(current);
    }

    @GetMapping("/hot")
    public Result queryHotSportPost(@RequestParam(value = "current", defaultValue = "1") Integer current) {
        return sportPostService.queryHotSportPost(current);
    }

    @GetMapping("/new")
    public Result queryNewSportPost(@RequestParam(value = "current", defaultValue = "1") Integer current) {
        return sportPostService.queryNewSportPost(current);
    }

    @GetMapping("/{id}")
    public Result querySportPostById(@PathVariable("id") Long id) {
        return sportPostService.querySportPostById(id);
    }

    @GetMapping("/likes/{id}")
    public Result querySportPostLikes(@PathVariable("id") Long id) {
        return sportPostService.querySportPostLikes(id);
    }

    @GetMapping("/of/user")
    public Result querySportPostByUserId(
            @RequestParam(value = "current", defaultValue = "1") Integer current,
            @RequestParam("id") Long id) {
        return sportPostService.querySportPostByUserId(current, id);
    }

    @GetMapping("/of/follow")
    public Result querySportPostOfFollow(
            @RequestParam("lastId") Long max, @RequestParam(value = "offset", defaultValue = "0") Integer offset){
        return sportPostService.querySportPostOfFollow(max, offset);
    }
}
