package com.yundongchang.service.impl;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.yundongchang.dto.Result;
import com.yundongchang.dto.ScrollResult;
import com.yundongchang.dto.UserDTO;
import com.yundongchang.entity.SportPost;
import com.yundongchang.entity.Follow;
import com.yundongchang.entity.User;
import com.yundongchang.mapper.SportPostMapper;
import com.yundongchang.service.ISportPostService;
import com.yundongchang.service.IFollowService;
import com.yundongchang.service.IUserService;
import com.yundongchang.utils.SystemConstants;
import com.yundongchang.utils.UserHolder;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static com.yundongchang.utils.RedisConstants.SPORT_POST_LIKED_KEY;
import static com.yundongchang.utils.RedisConstants.FEED_KEY;

/**
 * <p>
 * 运动动态服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Service
public class SportPostServiceImpl extends ServiceImpl<SportPostMapper, SportPost> implements ISportPostService {

    @Resource
    private IUserService userService;

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    @Resource
    private IFollowService followService;

    @Resource
    private FeedPushStreamConsumerService feedPushStreamConsumerService;

    @Override
    public Result queryHotSportPost(Integer current) {
        // 根据用户查询
        Page<SportPost> page = query()
                .orderByDesc("liked")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        // 获取当前页数据
        List<SportPost> records = page.getRecords();
        // 批量填充用户信息和点赞状态
        batchFillUserInfo(records);
        batchFillLikeStatus(records);
        return Result.ok(records);
    }

    @Override
    public Result queryNewSportPost(Integer current) {
        Page<SportPost> page = query()
                .orderByDesc("create_time")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        List<SportPost> records = page.getRecords();
        // 批量填充用户信息和点赞状态
        batchFillUserInfo(records);
        batchFillLikeStatus(records);
        return Result.ok(records);
    }

    @Override
    public Result querySportPostById(Long id) {
        // 1.查询动态
        SportPost sportPost = getById(id);
        if (sportPost == null) {
            return Result.fail("动态不存在！");
        }
        // 2.查询动态有关的用户
        querySportPostUser(sportPost);
        // 3.查询动态是否被点赞
        isSportPostLiked(sportPost);
        return Result.ok(sportPost);
    }

    private void isSportPostLiked(SportPost sportPost) {
        // 1.获取登录用户
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            // 用户未登录，无需查询是否点赞
            return;
        }
        Long userId = user.getId();
        // 2.判断当前登录用户是否已经点赞
        String key = SPORT_POST_LIKED_KEY + sportPost.getId();
        Double score = stringRedisTemplate.opsForZSet().score(key, userId.toString());
        sportPost.setIsLike(score != null);
    }

    @Override
    public Result likeSportPost(Long id) {
        // 1.获取登录用户
        Long userId = UserHolder.getUser().getId();
        // 2.判断当前登录用户是否已经点赞
        String key = SPORT_POST_LIKED_KEY + id;
        Double score = stringRedisTemplate.opsForZSet().score(key, userId.toString());
        if (score == null) {
            // 3.如果未点赞，可以点赞
            // 3.1.数据库点赞数 + 1
            boolean isSuccess = update().setSql("liked = liked + 1").eq("id", id).update();
            // 3.2.保存用户到Redis的set集合  zadd key value score
            if (isSuccess) {
                stringRedisTemplate.opsForZSet().add(key, userId.toString(), System.currentTimeMillis());
            }
        } else {
            // 4.如果已点赞，取消点赞
            // 4.1.数据库点赞数 -1
            boolean isSuccess = update().setSql("liked = liked - 1").eq("id", id).update();
            // 4.2.把用户从Redis的set集合移除
            if (isSuccess) {
                stringRedisTemplate.opsForZSet().remove(key, userId.toString());
            }
        }
        return Result.ok();
    }

    @Override
    public Result querySportPostLikes(Long id) {
        String key = SPORT_POST_LIKED_KEY + id;
        // 1.查询top5的点赞用户 zrange key 0 4
        Set<String> top5 = stringRedisTemplate.opsForZSet().range(key, 0, 4);
        if (top5 == null || top5.isEmpty()) {
            return Result.ok(Collections.emptyList());
        }
        // 2.解析出其中的用户id
        List<Long> ids = top5.stream().map(Long::valueOf).collect(Collectors.toList());
        // 3.批量查询用户
        List<User> users = userService.listByIds(ids);
        // 4.按原始顺序排序
        Map<Long, User> userMap = users.stream()
                .collect(Collectors.toMap(User::getId, u -> u));
        List<UserDTO> userDTOS = ids.stream()
                .map(userMap::get)
                .filter(u -> u != null)
                .map(user -> BeanUtil.copyProperties(user, UserDTO.class))
                .collect(Collectors.toList());
        // 5.返回
        return Result.ok(userDTOS);
    }

    @Override
    public Result saveSportPost(SportPost sportPost) {
        // 1.获取登录用户
        UserDTO user = UserHolder.getUser();
        sportPost.setUserId(user.getId());
        sportPost.setLiked(0);
        sportPost.setComments(0);
        sportPost.setCreateTime(LocalDateTime.now());
        sportPost.setUpdateTime(LocalDateTime.now());
        // 2.保存运动动态
        boolean isSuccess = save(sportPost);
        if(!isSuccess){
            return Result.fail("新增动态失败!");
        }
        // 3.查询动态作者的所有粉丝 select * from t_follow where follow_user_id = ?
        List<Follow> follows = followService.query().eq("follow_user_id", user.getId()).list();
        // 4.异步推送：将消息发送到 Stream 消费者，由消费者异步处理
        if (!follows.isEmpty()) {
            String followerIds = follows.stream()
                    .map(f -> f.getUserId().toString())
                    .collect(Collectors.joining(","));
            feedPushStreamConsumerService.enqueueMessage(sportPost.getId(), followerIds);
        }
        // 5.返回id
        return Result.ok(sportPost.getId());
    }

    @Override
    public Result deleteSportPost(Long id) {
        // 1.获取登录用户
        UserDTO user = UserHolder.getUser();
        // 2.查询动态
        SportPost sportPost = getById(id);
        if (sportPost == null) {
            return Result.fail("动态不存在！");
        }
        // 3.校验是否是自己的动态
        if (!sportPost.getUserId().equals(user.getId())) {
            return Result.fail("无权删除！");
        }
        // 4.删除动态
        boolean isSuccess = removeById(id);
        if (!isSuccess) {
            return Result.fail("删除失败！");
        }
        // 5.删除Redis中的点赞记录
        String likeKey = SPORT_POST_LIKED_KEY + id;
        stringRedisTemplate.delete(likeKey);
        return Result.ok();
    }

    @Override
    public Result querySportPostOfFollow(Long max, Integer offset) {
        // 1.获取当前用户
        Long userId = UserHolder.getUser().getId();
        // 2.查询收件箱 ZREVRANGEBYSCORE key Max Min LIMIT offset count
        String key = FEED_KEY + userId;
        Set<ZSetOperations.TypedTuple<String>> typedTuples = stringRedisTemplate.opsForZSet()
                .reverseRangeByScoreWithScores(key, 0, max, offset, 2);
        // 3.非空判断
        if (typedTuples == null || typedTuples.isEmpty()) {
            return Result.ok();
        }
        // 4.解析数据：postId、minTime（时间戳）、offset
        List<Long> ids = new ArrayList<>(typedTuples.size());
        long minTime = 0; // 2
        int os = 1; // 2
        for (ZSetOperations.TypedTuple<String> tuple : typedTuples) { // 5 4 4 2 2
            // 4.1.获取id
            ids.add(Long.valueOf(tuple.getValue()));
            // 4.2.获取分数(时间戳）
            long time = tuple.getScore().longValue();
            if(time == minTime){
                os++;
            }else{
                minTime = time;
                os = 1;
            }
        }

        // 5.根据id查询动态
        String idStr = StrUtil.join(",", ids);
        List<SportPost> sportPosts = query().in("id", ids).last("ORDER BY FIELD(id," + idStr + ")").list();

        // 批量填充用户信息和点赞状态
        batchFillUserInfo(sportPosts);
        batchFillLikeStatus(sportPosts);

        // 6.封装并返回
        ScrollResult r = new ScrollResult();
        r.setList(sportPosts);
        r.setOffset(os);
        r.setMinTime(minTime);

        return Result.ok(r);
    }

    private void querySportPostUser(SportPost sportPost) {
        Long userId = sportPost.getUserId();
        User user = userService.getById(userId);
        if (user != null) {
            sportPost.setName(user.getNickName());
            sportPost.setIcon(user.getIcon());
        }
    }

    @Override
    public void fillSportPostUser(SportPost sportPost) {
        querySportPostUser(sportPost);
    }

    @Override
    public void fillSportPostLiked(SportPost sportPost) {
        isSportPostLiked(sportPost);
    }

    /**
     * 批量填充用户信息（解决 N+1 查询问题）
     */
    private void batchFillUserInfo(List<SportPost> posts) {
        if (posts == null || posts.isEmpty()) {
            return;
        }
        // 1. 收集所有用户 ID
        List<Long> userIds = posts.stream()
                .map(SportPost::getUserId)
                .distinct()
                .collect(Collectors.toList());
        // 2. 批量查询用户
        Map<Long, User> userMap = userService.listByIds(userIds).stream()
                .collect(Collectors.toMap(User::getId, u -> u));
        // 3. 填充用户信息
        posts.forEach(post -> {
            User user = userMap.get(post.getUserId());
            if (user != null) {
                post.setName(user.getNickName());
                post.setIcon(user.getIcon());
            }
        });
    }

    /**
     * 批量填充点赞状态（解决 N+1 查询问题）
     */
    private void batchFillLikeStatus(List<SportPost> posts) {
        if (posts == null || posts.isEmpty()) {
            return;
        }
        // 1. 获取登录用户
        UserDTO user = UserHolder.getUser();
        if (user == null) {
            return;
        }
        Long userId = user.getId();
        // 2. 批量查询点赞状态
        posts.forEach(post -> {
            String key = SPORT_POST_LIKED_KEY + post.getId();
            Double score = stringRedisTemplate.opsForZSet().score(key, userId.toString());
            post.setIsLike(score != null);
        });
    }

    @Override
    public Result queryMySportPost(Integer current) {
        UserDTO user = UserHolder.getUser();
        Page<SportPost> page = query()
                .eq("user_id", user.getId())
                .orderByDesc("create_time")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        List<SportPost> records = page.getRecords();
        batchFillUserInfo(records);
        batchFillLikeStatus(records);
        return Result.ok(records);
    }

    @Override
    public Result querySportPostByUserId(Integer current, Long userId) {
        Page<SportPost> page = query()
                .eq("user_id", userId)
                .orderByDesc("create_time")
                .page(new Page<>(current, SystemConstants.MAX_PAGE_SIZE));
        List<SportPost> records = page.getRecords();
        batchFillUserInfo(records);
        batchFillLikeStatus(records);
        return Result.ok(records);
    }
}
