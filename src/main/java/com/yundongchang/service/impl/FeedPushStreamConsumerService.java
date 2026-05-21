package com.yundongchang.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import javax.annotation.Resource;
import java.util.Map;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import static com.yundongchang.utils.RedisConstants.FEED_KEY;
import static com.yundongchang.utils.RedisConstants.FEED_STREAM_KEY;

/**
 * Feed 推送 Stream 消费者服务
 * 异步消费 stream.feed 中的消息，将动态推送到粉丝的 Feed 时间线
 *
 * 架构说明：
 * - 生产者（saveSportPost）：通过 XADD 将消息发送到 stream.feed
 * - 消费者（本服务）：在应用启动时订阅 stream.feed，异步处理消息
 *
 * 注意：由于 Spring Boot 2.3.12 的 Spring Data Redis 版本限制，
 * 此处使用内存队列模拟 Stream 消费行为。在生产环境中，
 * 可升级到 Spring Boot 2.7+ 使用原生 StreamReceiver。
 */
@Slf4j
@Service
public class FeedPushStreamConsumerService {

    @Resource
    private StringRedisTemplate stringRedisTemplate;

    private ExecutorService executor;
    private volatile boolean running = true;

    /**
     * 内存队列，用于缓存待处理的 Feed 推送消息
     * 生产环境中可替换为 Redis Stream 消费者
     */
    private final BlockingQueue<FeedPushMessage> messageQueue = new ArrayBlockingQueue<>(1024 * 1024);

    @PostConstruct
    public void init() {
        executor = Executors.newSingleThreadExecutor(r -> {
            Thread t = new Thread(r, "feed-push-consumer");
            t.setDaemon(true);
            return t;
        });
        executor.submit(this::consumeMessages);
        log.info("Feed Push Stream Consumer 已启动，监听 {}", FEED_STREAM_KEY);
    }

    @PreDestroy
    public void destroy() {
        running = false;
        if (executor != null) {
            executor.shutdown();
        }
        log.info("Feed Push Stream Consumer 已停止");
    }

    /**
     * 将消息加入处理队列（由生产者调用）
     */
    public void enqueueMessage(Long postId, String followerIds) {
        try {
            messageQueue.put(new FeedPushMessage(postId, followerIds));
            log.debug("Feed 消息已入队: postId={}, 粉丝数={}", postId,
                    followerIds != null ? followerIds.split(",").length : 0);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Feed 消息入队失败", e);
        }
    }

    private void consumeMessages() {
        log.info("Feed Push Consumer 开始处理队列消息");
        while (running) {
            try {
                FeedPushMessage message = messageQueue.take();
                processFeedMessage(message);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                log.info("Feed Push Consumer 被中断");
                break;
            } catch (Exception e) {
                log.error("处理 Feed 消息异常", e);
            }
        }
    }

    private void processFeedMessage(FeedPushMessage message) {
        String postId = String.valueOf(message.getPostId());
        String followerIdsStr = message.getFollowerIds();

        if (followerIdsStr == null || followerIdsStr.isEmpty()) {
            log.warn("无效的 Feed 消息: postId={}", postId);
            return;
        }

        String[] followerIds = followerIdsStr.split(",");
        long timestamp = System.currentTimeMillis();

        for (String followerId : followerIds) {
            try {
                String key = FEED_KEY + followerId.trim();
                stringRedisTemplate.opsForZSet().add(key, postId, timestamp);
            } catch (Exception e) {
                log.error("推送 Feed 到粉丝失败: followerId={}, postId={}", followerId, postId, e);
            }
        }

        log.debug("Feed 推送完成: postId={}, 粉丝数={}", postId, followerIds.length);
    }

    /**
     * Feed 推送消息 DTO
     */
    private static class FeedPushMessage {
        private final Long postId;
        private final String followerIds;

        public FeedPushMessage(Long postId, String followerIds) {
            this.postId = postId;
            this.followerIds = followerIds;
        }

        public Long getPostId() {
            return postId;
        }

        public String getFollowerIds() {
            return followerIds;
        }
    }
}
