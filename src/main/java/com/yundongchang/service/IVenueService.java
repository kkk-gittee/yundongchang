package com.yundongchang.service;

import com.yundongchang.dto.Result;
import com.yundongchang.entity.Venue;
import com.baomidou.mybatisplus.extension.service.IService;

/**
 * <p>
 * 场馆服务类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
public interface IVenueService extends IService<Venue> {

    Result queryById(Long id);

    Result update(Venue venue);

    Result queryVenueByType(Integer typeId, Integer current, Double x, Double y);
}
