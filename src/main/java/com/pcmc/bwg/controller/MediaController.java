package com.pcmc.bwg.controller;

import com.pcmc.bwg.service.FileStorageService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping({"/api/v1/media", "/api/media"})
public class MediaController {

    private final FileStorageService fileStorageService;

    public MediaController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadMedia(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", required = false) String folder,
            HttpServletRequest request) {
        String storedUrl = fileStorageService.store(file, folder);
        String fullUrl = toFullUrlIfRelative(storedUrl, request);
        return ResponseEntity.ok(Map.of(
                "url", fullUrl,
                "provider", fileStorageService.getActiveProvider(),
                "size", file.getSize()
        ));
    }

    private String toFullUrlIfRelative(String url, HttpServletRequest request) {
        if (url == null || url.isBlank()) {
            return "";
        }
        if (url.startsWith("http://") || url.startsWith("https://")) {
            return url;
        }
        String scheme = request.getHeader("X-Forwarded-Proto");
        if (scheme == null || scheme.isBlank()) {
            scheme = request.getScheme();
        }
        String host = request.getHeader("X-Forwarded-Host");
        if (host == null || host.isBlank()) {
            host = request.getHeader("Host");
        }
        if (host == null || host.isBlank()) {
            int port = request.getServerPort();
            boolean defaultPort = ("http".equalsIgnoreCase(scheme) && port == 80)
                    || ("https".equalsIgnoreCase(scheme) && port == 443);
            host = defaultPort ? request.getServerName() : request.getServerName() + ":" + port;
        }
        String path = url.startsWith("/") ? url : "/" + url;
        return scheme + "://" + host + path;
    }
}
