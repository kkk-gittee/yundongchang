package com.yundongchang.controller;


import com.yundongchang.dto.Result;
import com.yundongchang.entity.VenueType;
import com.yundongchang.service.IVenueTypeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import java.util.List;

/**
 * <p>
 * 场馆类型控制器
 * </p>
 *
 * @author yundongchang
 */
@RestController
@RequestMapping("/venue-type")
public class VenueTypeController {
    @Resource
    private IVenueTypeService venueTypeService;

    @GetMapping("list")
    public Result queryTypeList() {
        List<VenueType> typeList = venueTypeService
                .query().orderByAsc("sort").list();
        return Result.ok(typeList);
    }
}
