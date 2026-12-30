package com.pcmc.bwg.controller;

import com.pcmc.bwg.config.FileStorageProperties;
import com.pcmc.bwg.service.FileStorageService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping({"/api/v1/media", "/api/media"})
public class MediaController {

    private final FileStorageService fileStorageService;
    private final FileStorageProperties fileStorageProperties;

    public MediaController(FileStorageService fileStorageService,
                           FileStorageProperties fileStorageProperties) {
        this.fileStorageService = fileStorageService;
        this.fileStorageProperties = fileStorageProperties;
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

    @GetMapping("/file/{filename}")
    public ResponseEntity<Resource> getMediaFile(@PathVariable("filename") String filename) {
        return serveLocalFile(null, filename);
    }

    @GetMapping("/file/{folder}/{filename}")
    public ResponseEntity<Resource> getMediaFileInFolder(
            @PathVariable("folder") String folder,
            @PathVariable("filename") String filename) {
        return serveLocalFile(folder, filename);
    }

    private ResponseEntity<Resource> serveLocalFile(String folder, String filename) {
        try {
            Path baseDir = Path.of(fileStorageProperties.getUploadDir()).toAbsolutePath().normalize();
            String safeFile = Path.of(filename).getFileName().toString();
            Path target = (folder != null && !folder.isBlank())
                    ? baseDir.resolve(folder.replaceAll("[^A-Za-z0-9_-]", "")).resolve(safeFile).normalize()
                    : baseDir.resolve(safeFile).normalize();
            if (!target.startsWith(baseDir) || !Files.exists(target)) {
                return ResponseEntity.notFound().build();
            }
            Resource resource = new UrlResource(target.toUri());
            String probed = Files.probeContentType(target);
            MediaType mediaType = (probed != null && !probed.isBlank())
                    ? MediaType.parseMediaType(probed)
                    : MediaType.APPLICATION_OCTET_STREAM;
            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .cacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic())
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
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

        String baseUrlPrefix = fileStorageProperties.getBaseUrl() != null
                ? fileStorageProperties.getBaseUrl().replaceAll("/+$", "")
                : "/files/photos";
        String relativePart = url.startsWith(baseUrlPrefix + "/")
                ? url.substring(baseUrlPrefix.length() + 1)
                : (url.startsWith("/") ? url.substring(1) : url);

        boolean isLocalhost = host.startsWith("localhost") || host.startsWith("127.0.0.1");
        String apiMount = isLocalhost ? "/api/v1/media/file/" : "/mobile-api/media/file/";
        return scheme + "://" + host + apiMount + relativePart;
    }
}
