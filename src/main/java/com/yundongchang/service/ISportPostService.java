package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.SportPost;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 运动动态服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface ISportPostService extends IService<SportPost> {

    Result queryHotSportPost(Integer current);

    Result querySportPostById(Long id);

    Result likeSportPost(Long id);

    Result querySportPostLikes(Long id);

    Result saveSportPost(SportPost sportPost);

    Result deleteSportPost(Long id);

    Result querySportPostOfFollow(Long max, Integer offset);

    void fillSportPostUser(SportPost sportPost);

    void fillSportPostLiked(SportPost sportPost);

    Result queryNewSportPost(Integer current);

    Result queryMySportPost(Integer current);

    Result querySportPostByUserId(Integer current, Long userId);

}
