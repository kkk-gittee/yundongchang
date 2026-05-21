-- 场馆时段预约 Lua 脚本
-- 原子性地检查容量并递增已预约数
-- KEYS[1]: slotKey (venue:slot:{venueId}:{date})
-- ARGV[1]: slot (时段，如 "10:00-11:00")
-- ARGV[2]: capacity (容量上限)
-- 返回值: 成功返回递增后的值，失败返回 -1

local key = KEYS[1]
local slot = ARGV[1]
local capacity = tonumber(ARGV[2])

-- 获取当前已预约数
local booked = tonumber(redis.call('hget', key, slot) or '0')

-- 检查是否已满
if booked >= capacity then
    return -1
end

-- 原子递增
local newVal = redis.call('hincrby', key, slot, 1)
return newVal
