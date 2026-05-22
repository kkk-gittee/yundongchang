package com.yundongchang.utils;

public class RedisConstants {
    public static final String LOGIN_CODE_KEY = "login:code:";
    public static final Long LOGIN_CODE_TTL = 2L;
    public static final String LOGIN_USER_KEY = "login:token:";
    public static final Long LOGIN_USER_TTL = 30L;

    public static final Long CACHE_NULL_TTL = 2L;

    public static final Long CACHE_VENUE_TTL = 30L;
    public static final String CACHE_VENUE_KEY = "cache:venue:";

    public static final String LOCK_VENUE_KEY = "lock:venue:";
    public static final Long LOCK_VENUE_TTL = 10L;

    public static final String SECKILL_STOCK_KEY = "seckill:stock:";
    public static final String SECKILL_ORDER_KEY = "seckill:order:";
    public static final String SPORT_POST_LIKED_KEY = "sport_post:liked:";
    public static final String FEED_KEY = "feed:";
    public static final String VENUE_GEO_KEY = "venue:geo:";
    public static final String USER_SIGN_KEY = "sign:";
    public static final String LOCK_ORDER_KEY = "lock:order:";
    public static final String VENUE_SLOT_KEY = "venue:slot:";
    public static final String FEED_STREAM_KEY = "stream.feed";
    public static final String FEED_CONSUMER_GROUP = "feed-push-group";
    public static final String FEED_CONSUMER_NAME = "feed-consumer-1";
    public static final String FOLLOW_KEY = "follows:";
}
