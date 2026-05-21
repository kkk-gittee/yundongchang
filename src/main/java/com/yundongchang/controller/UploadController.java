package com.yundongchang.controller;

import cn.hutool.core.io.FileUtil;
import cn.hutool.core.util.StrUtil;
import com.yundongchang.dto.Result;
import com.yundongchang.utils.SystemConstants;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.PostConstruct;
import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("upload")
public class UploadController {

    private static final Set<String> ALLOWED_EXTENSIONS = new HashSet<>(Arrays.asList(
            "jpg", "jpeg", "png", "gif", "webp"
    ));

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @PostConstruct
    public void init() {
        File dir = new File(SystemConstants.IMAGE_UPLOAD_DIR);
        if (!dir.exists()) {
            dir.mkdirs();
            log.info("创建上传目录: {}", SystemConstants.IMAGE_UPLOAD_DIR);
        }
    }

    @PostMapping("sport-post")
    public Result uploadImage(@RequestParam("file") MultipartFile image) {
        // 1. 校验文件大小
        if (image.getSize() > MAX_FILE_SIZE) {
            return Result.fail("文件大小不能超过 10MB");
        }
        // 2. 校验文件类型
        String originalFilename = image.getOriginalFilename();
        if (StrUtil.isBlank(originalFilename)) {
            return Result.fail("文件名不能为空");
        }
        String suffix = StrUtil.subAfter(originalFilename, ".", true).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(suffix)) {
            return Result.fail("不支持的文件类型，仅支持: jpg, jpeg, png, gif, webp");
        }
        try {
            // 生成新文件名
            String fileName = createNewFileName(originalFilename);
            // 保存文件
            File dest = new File(SystemConstants.IMAGE_UPLOAD_DIR, fileName);
            image.transferTo(dest);
            // 返回结果
            log.debug("文件上传成功，{}", fileName);
            return Result.ok(fileName);
        } catch (IOException e) {
            log.error("文件上传失败", e);
            return Result.fail("文件上传失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/sport-post/delete")
    public Result deleteSportPostImg(@RequestParam("name") String filename) {
        // 防止路径遍历攻击
        if (filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            return Result.fail("非法文件名");
        }
        try {
            File file = new File(SystemConstants.IMAGE_UPLOAD_DIR, filename);
            // 确保文件在上传目录内
            if (!file.getCanonicalPath().startsWith(new File(SystemConstants.IMAGE_UPLOAD_DIR).getCanonicalPath())) {
                return Result.fail("非法文件路径");
            }
            if (file.isDirectory()) {
                return Result.fail("错误的文件名称");
            }
            FileUtil.del(file);
            return Result.ok();
        } catch (IOException e) {
            log.error("删除文件失败", e);
            return Result.fail("删除文件失败");
        }
    }

    private String createNewFileName(String originalFilename) {
        // 获取后缀
        String suffix = StrUtil.subAfter(originalFilename, ".", true);
        // 生成目录
        String name = UUID.randomUUID().toString();
        int hash = name.hashCode();
        int d1 = hash & 0xF;
        int d2 = (hash >> 4) & 0xF;
        // 判断目录是否存在
        File dir = new File(SystemConstants.IMAGE_UPLOAD_DIR, StrUtil.format("/sport-posts/{}/{}", d1, d2));
        if (!dir.exists()) {
            dir.mkdirs();
        }
        // 生成文件名
        return StrUtil.format("/sport-posts/{}/{}/{}.{}", d1, d2, name, suffix);
    }
}
