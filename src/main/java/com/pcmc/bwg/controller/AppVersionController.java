package com.pcmc.bwg.controller;

import com.pcmc.bwg.dto.AppVersionResponse;
import com.pcmc.bwg.dto.AppVersionUpdateRequest;
import com.pcmc.bwg.entity.AppVersionConfig;
import com.pcmc.bwg.service.AppVersionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class AppVersionController {

    private final AppVersionService appVersionService;

    public AppVersionController(AppVersionService appVersionService) {
        this.appVersionService = appVersionService;
    }

    @GetMapping({ "/api/v1/app/version", "/api/app/version" })
    public ResponseEntity<AppVersionResponse> checkVersion(
            @RequestParam(value = "currentVersion", required = false) String currentVersion,
            @RequestParam(value = "versionCode", required = false) Integer versionCode,
            HttpServletRequest request) {
        String origin = buildOrigin(request);
        return ResponseEntity.ok(appVersionService.checkVersion(currentVersion, versionCode, origin));
    }

    @GetMapping({ "/api/v1/app/download/{filename}", "/api/app/download/{filename}" })
    public ResponseEntity<Resource> downloadApk(@PathVariable("filename") String filename) {
        Resource resource = appVersionService.loadApk(filename);
        String resolvedName = resource.getFilename() != null ? resource.getFilename() : "bwg-mobile.apk";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/vnd.android.package-archive"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resolvedName + "\"")
                .body(resource);
    }

    @PutMapping("/api/admin/app-version")
    public ResponseEntity<AppVersionConfig> updateVersionConfig(@Valid @RequestBody AppVersionUpdateRequest request) {
        return ResponseEntity.ok(appVersionService.updateConfig(request));
    }

    @PostMapping(value = "/api/admin/app-version/upload-apk", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AppVersionConfig> uploadApk(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "version", required = false) String version) {
        return ResponseEntity.ok(appVersionService.storeApk(file, version));
    }

    private String buildOrigin(HttpServletRequest request) {
        String scheme = request.getHeader("X-Forwarded-Proto");
        if (scheme == null || scheme.isBlank()) {
            scheme = request.getScheme();
        }
        String host = request.getHeader("X-Forwarded-Host");
        if (host == null || host.isBlank()) {
            int port = request.getServerPort();
            boolean defaultPort = ("http".equalsIgnoreCase(scheme) && port == 80)
                    || ("https".equalsIgnoreCase(scheme) && port == 443);
            host = defaultPort ? request.getServerName() : request.getServerName() + ":" + port;
        }
        return scheme + "://" + host;
    }
}
