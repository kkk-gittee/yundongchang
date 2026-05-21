package com.yundongchang.service.impl;

import com.yundongchang.entity.UserProfile;
import com.yundongchang.mapper.UserProfileMapper;
import com.yundongchang.service.IUserProfileService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

/**
 * <p>
 * 用户档案服务实现类
 * </p>
 *
 * @author yundongchang
 * @since 2024-01-01
 */
@Service
public class UserProfileServiceImpl extends ServiceImpl<UserProfileMapper, UserProfile> implements IUserProfileService {

}
