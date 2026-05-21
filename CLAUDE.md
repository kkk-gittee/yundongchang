# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

云动场 (Yundongchang) is a smart venue booking and sports social platform built with Spring Boot 2.3.12 and Java 8. It features seckill ticketing, cache optimization, feed streams, GEO location search, and bitmap check-in.

## Build & Run

```bash
# Build project
mvn clean package

# Run application (port 8081)
mvn spring-boot:run

# Run tests
mvn test
```

## Architecture

**Tech Stack:** Spring Boot 2.3.12, MyBatis-Plus 3.4.3, Redis (Lettuce), Redisson, MySQL, Hutool

**Layered Architecture:**
- `controller/` - REST API endpoints
- `service/` + `service/impl/` - Business logic interfaces and implementations
- `mapper/` - MyBatis-Plus data access layer
- `entity/` - Database entity classes
- `dto/` - Data transfer objects (Result, UserDTO, LoginFormDTO, ScrollResult)
- `config/` - Spring configuration (MVC, MyBatis, Redisson)
- `utils/` - Utility classes (Redis, authentication, caching)

**Key Modules:**
- User authentication with Redis token storage and refresh interceptor
- Venue management with Redis caching (30min TTL) and null value caching (2min TTL)
- Seckill coupon system with Redis stock counting, Lua scripts, Stream message queue, and Redisson distributed locks
- Sport post feed with Redis sorted sets for timeline (push-pull model)
- GEO search for nearby venues
- Bitmap check-in for daily attendance tracking
- Follow system with Redis Set for common follow queries

**Redis Key Conventions:** Defined in `RedisConstants.java` - use prefixes like `login:code:`, `cache:venue:`, `lock:venue:`, `seckill:stock:`, `sport_post:liked:`, `feed:`, `venue:geo:`, `sign:`

**Authentication Flow:** Two interceptors in `MvcConfig.java` - `RefreshTokenInterceptor` (order 0) refreshes token TTL, `LoginInterceptor` (order 1) checks login status. Excluded paths: `/venue/**`, `/coupon/**`, `/venue-type/**`, `/upload/**`, `/sport-post/hot`, `/user/code`, `/user/login`

**Unified Response:** All APIs return `Result` object with success/errorMsg/data fields

## Configuration

Database and Redis connections configured in `src/main/resources/application.yaml`. Default: MySQL on localhost:3306/yundongchang, Redis on 192.168.150.101:6379.
