-- V2: 添加数据库索引优化查询性能
-- 执行时间: 2026-05-07

-- ========================================
-- t_follow 表索引
-- ========================================
-- 用户关注列表查询
CREATE INDEX idx_follow_user_id ON t_follow(user_id);
-- 粉丝列表查询
CREATE INDEX idx_follow_follow_user_id ON t_follow(follow_user_id);
-- 唯一约束：防止重复关注
CREATE UNIQUE INDEX idx_follow_unique ON t_follow(user_id, follow_user_id);

-- ========================================
-- t_coupon_order 表索引
-- ========================================
-- 用户订单列表查询
CREATE INDEX idx_coupon_order_user_id ON t_coupon_order(user_id);
-- 优惠券订单查询
CREATE INDEX idx_coupon_order_coupon_id ON t_coupon_order(coupon_id);
-- 秒杀去重查询（user_id + coupon_id）
CREATE INDEX idx_coupon_order_user_coupon ON t_coupon_order(user_id, coupon_id);

-- ========================================
-- t_sport_post 表索引
-- ========================================
-- 用户动态列表查询
CREATE INDEX idx_sport_post_user_id ON t_sport_post(user_id);
-- 最新动态查询
CREATE INDEX idx_sport_post_create_time ON t_sport_post(create_time);
-- 热门动态查询（按点赞数排序）
CREATE INDEX idx_sport_post_liked ON t_sport_post(liked DESC);

-- ========================================
-- t_post_comment 表索引
-- ========================================
-- 动态评论列表查询
CREATE INDEX idx_post_comment_post_id ON t_post_comment(post_id);
-- 用户评论查询
CREATE INDEX idx_post_comment_user_id ON t_post_comment(user_id);
-- 子评论查询
CREATE INDEX idx_post_comment_parent_id ON t_post_comment(parent_id);

-- ========================================
-- t_venue_order 表索引
-- ========================================
-- 用户预约订单查询
CREATE INDEX idx_venue_order_user_id ON t_venue_order(user_id);
-- 场馆预约查询
CREATE INDEX idx_venue_order_venue_date ON t_venue_order(venue_id, book_date);
