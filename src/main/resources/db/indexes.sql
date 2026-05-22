-- 云动场数据库索引优化
-- 执行前请备份数据库

-- 场馆订单表：用户+场馆+日期+时段 联合索引（解决重复预订查询慢）
CREATE INDEX idx_venue_order_user_venue_date_slot
ON t_venue_order (user_id, venue_id, book_date, book_slot);

-- 场馆订单表：用户查询我的订单
CREATE INDEX idx_venue_order_user_status
ON t_venue_order (user_id, status);

-- 场馆订单表：按状态查询（取消时校验）
CREATE INDEX idx_venue_order_status
ON t_venue_order (status);

-- 运动动态表：按创建时间倒序查询（Feed流核心查询）
CREATE INDEX idx_sport_post_create_time
ON t_sport_post (create_time);

-- 运动动态表：按点赞数倒序（热门动态查询）
CREATE INDEX idx_sport_post_liked
ON t_sport_post (liked);

-- 运动动态表：按用户查询动态
CREATE INDEX idx_sport_post_user_id
ON t_sport_post (user_id);

-- 评论表：按帖子查询一级评论
CREATE INDEX idx_post_comment_post_parent
ON t_post_comment (post_id, parent_id);

-- 优惠券订单表：用户+优惠券 去重查询
CREATE INDEX idx_coupon_order_user_coupon
ON t_coupon_order (user_id, coupon_id);

-- 关注表：查询某用户的关注列表
CREATE INDEX idx_follow_user_follow
ON t_follow (user_id, follow_user_id);

-- 关注表：查询某用户的粉丝列表
CREATE INDEX idx_follow_follow_user
ON t_follow (follow_user_id);

-- 场馆表：按类型查询
CREATE INDEX idx_venue_type_id
ON t_venue (type_id);
