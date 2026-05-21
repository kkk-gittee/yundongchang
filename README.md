# 云动场 - 智能场馆预订与运动社交平台

> 基于 Spring Boot + Redis + MySQL + React 的全栈运动服务应用，涵盖高并发秒杀、缓存优化、Feed 时间线、地理位置搜索等核心技术场景。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Spring Boot 2.3、MyBatis-Plus 3.4、Redis (Lettuce)、Redisson |
| 前端 | React 19、TypeScript、Vite 6、TailwindCSS 4、Framer Motion |
| 数据库 | MySQL 5.7、Redis 6 |
| 部署 | Docker Compose、Nginx |

## 功能模块

### 用户系统
- 手机号 + 验证码登录（Redis 存储验证码，2 分钟过期）
- Token 认证（Redis Hash 存储，双拦截器：登录校验 + Token 刷新）
- 每日签到打卡（Redis Bitmap 实现，统计连续签到天数）
- 个人中心（关注/粉丝数、积分等级）

### 场馆管理
- 场馆分类浏览（10 种运动类型）
- 场馆名称搜索（模糊匹配）
- 场馆详情（Redis 缓存 30 分钟，空值缓存 2 分钟防穿透）
- GEO 地理位置搜索附近场馆（Redis GEO）

### 场馆预订
- 7 天日历 + 12 个时段网格可视化
- Redis Hash + Lua 脚本原子控制时段容量，防止超卖
- 优惠券抵扣预约

### 秒杀优惠券
- Redis Lua 脚本原子扣减库存（零超卖）
- Redis Stream 消息队列异步落库
- Redisson 分布式锁防重复下单
- Redis Set 幂等校验（同一用户限购）
- 启动时自动预热库存到 Redis

### 运动社交
- 发布运动动态（支持最多 9 张图片）
- 三种 Feed 流：热门（ZSet 排序）、最新（时间排序）、关注（推拉模型）
- 异步 Feed 推送（Stream 消息队列解耦发布与推送）
- 点赞/取消点赞（Redis Set）
- 评论系统（支持二级回复）
- 关注/取关用户、共同关注查询（Redis Set 交集）

### 图片上传
- 按用户 ID 哈希分目录存储
- 文件类型校验、大小限制（10MB）

## 项目结构

```
yundongchang/
├── src/main/java/com/yundongchang/
│   ├── controller/          # REST API 接口
│   ├── service/impl/        # 业务逻辑实现
│   ├── mapper/              # MyBatis-Plus 数据访问
│   ├── entity/              # 数据库实体
│   ├── dto/                 # 数据传输对象
│   ├── config/              # Spring 配置（拦截器、CORS、Redisson、Swagger）
│   └── utils/               # 工具类（Redis、缓存、分布式锁、ID 生成）
├── src/main/resources/
│   ├── application.yaml     # 应用配置
│   ├── db/yundongchang.sql  # 数据库建表 + 初始数据
│   ├── mapper/              # MyBatis XML 映射
│   └── *.lua                # Redis Lua 脚本
├── frontend/                # React 前端
│   ├── src/pages/           # 页面组件
│   ├── src/components/      # 复用组件
│   ├── src/api/             # API 封装
│   └── src/lib/             # 工具库（axios、auth）
├── Dockerfile               # 后端 Docker 构建
├── docker-compose.yml       # 一键部署
└── start.bat / run.ps1      # 本地一键启动
```

## Redis 数据结构应用总结

| 数据结构 | 使用场景 | 说明 |
|----------|---------|------|
| String | 验证码、Token、库存计数 | `login:code:`、`login:token:`、`seckill:stock:` |
| Set | 点赞记录、关注关系、幂等校验 | `sport_post:liked:`、`seckill:order:` |
| ZSet | Feed 时间线、热门排序 | `feed:`、按点赞数排序 |
| Hash | 场馆时段容量、用户信息 | `venue:slot:{venueId}:{date}` |
| Bitmap | 每日签到 | `sign:{userId}`，按日期偏移 |
| GEO | 附近场馆搜索 | `venue:geo:`，支持距离排序 |
| Stream | 秒杀订单、Feed 推送异步消息队列 | `stream.orders`、`stream.feed` |

## 本地开发

### 环境要求
- JDK 21
- Node.js 18+
- MySQL 5.7+
- Redis 6+

### 启动方式一：一键脚本
```bash
# Windows
start.bat        # 或 run.ps1 (PowerShell)

# 停止
stop.bat         # 或 stop.ps1
```

### 启动方式二：手动启动
```bash
# 后端
mvn clean package
java -jar target/yundongchang-0.0.1-SNAPSHOT.jar

# 前端
cd frontend
npm install
npm run dev
```

### 环境变量配置
可通过环境变量覆盖默认配置：
```bash
export DB_HOST=127.0.0.1
export DB_PORT=3306
export DB_USERNAME=root
export DB_PASSWORD=123456
export REDIS_HOST=localhost
export REDIS_PORT=6379
```

## Docker 部署

```bash
# 一键启动（MySQL + Redis + 后端 + 前端）
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止
docker-compose down
```

启动后访问：
- 前端：http://localhost:3000
- 后端 API：http://localhost:8081
- Swagger 文档：http://localhost:8081/swagger-ui/index.html

## API 接口概览

| 模块 | 接口 | 方法 |
|------|------|------|
| 用户 | `/user/code`、`/user/login`、`/user/logout`、`/user/me` | POST/GET |
| 签到 | `/user/sign`、`/user/sign/count`、`/user/sign/today` | POST/GET |
| 场馆 | `/venue/{id}`、`/venue/of/type`、`/venue/of/name` | GET |
| 场馆类型 | `/venue-type/list` | GET |
| 场馆预约 | `/venue-order/slots`、`/venue-order/book`、`/venue-order/my` | GET/POST |
| 优惠券 | `/coupon/list/{venueId}`、`/coupon/seckill` | GET/POST |
| 优惠券下单 | `/coupon-order/seckill/{id}`、`/coupon-order/purchase/{id}` | POST |
| 运动动态 | `/sport-post`、`/sport-post/hot`、`/sport-post/new` | POST/GET |
| 评论 | `/post-comments`、`/post-comments/of/post/{postId}` | POST/GET |
| 关注 | `/follow/{id}/{isFollow}`、`/follow/common/{id}` | PUT/GET |
| 上传 | `/upload/sport-post` | POST |

## License

MIT
