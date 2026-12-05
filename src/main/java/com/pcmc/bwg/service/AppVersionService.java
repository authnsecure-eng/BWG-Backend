package com.pcmc.bwg.service;

import com.pcmc.bwg.config.AppVersionProperties;
import com.pcmc.bwg.dto.AppVersionResponse;
import com.pcmc.bwg.dto.AppVersionUpdateRequest;
import com.pcmc.bwg.entity.AppVersionConfig;
import com.pcmc.bwg.exception.BadRequestException;
import com.pcmc.bwg.exception.ResourceNotFoundException;
import com.pcmc.bwg.repository.AppVersionConfigRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;

@Service
public class AppVersionService {

    private final AppVersionConfigRepository repository;
    private final AppVersionProperties properties;

    public AppVersionService(AppVersionConfigRepository repository, AppVersionProperties properties) {
        this.repository = repository;
        this.properties = properties;
    }

    @Transactional(readOnly = true)
    public AppVersionResponse checkVersion(String currentVersion, Integer currentVersionCode, String serverOrigin) {
        AppVersionConfig config = getOrDefaultConfig();

        boolean versionDiffers = currentVersion != null && !currentVersion.trim().isEmpty()
                && !config.getLatestVersion().trim().equalsIgnoreCase(currentVersion.trim());
        boolean codeDiffers = currentVersionCode != null
                && config.getLatestVersionCode() != null
                && currentVersionCode < config.getLatestVersionCode();

        boolean updateAvailable = versionDiffers || codeDiffers;
        boolean belowMinimum = currentVersion != null && !currentVersion.trim().isEmpty()
                && compareVersions(currentVersion.trim(), config.getMinSupportedVersion().trim()) < 0;

        boolean forceUpdate = updateAvailable && (config.isForceUpdate() || belowMinimum);

        String customDownloadUrl = null;
        if (config.getCustomApkFilename() != null && !config.getCustomApkFilename().isBlank()) {
            String base = serverOrigin != null ? serverOrigin.replaceAll("/+$", "") : "";
            customDownloadUrl = base + properties.getDownloadBaseUrl() + "/" + config.getCustomApkFilename();
        }

        String effectiveUrl = "CUSTOM".equalsIgnoreCase(config.getUpdateSource())
                ? customDownloadUrl
                : config.getPlaystoreUrl();

        AppVersionResponse res = new AppVersionResponse();
        res.setUpdateAvailable(updateAvailable);
        res.setForceUpdate(forceUpdate);
        res.setCurrentVersion(currentVersion);
        res.setLatestVersion(config.getLatestVersion());
        res.setLatestVersionCode(config.getLatestVersionCode());
        res.setMinSupportedVersion(config.getMinSupportedVersion());
        res.setUpdateSource(config.getUpdateSource());
        res.setDownloadUrl(effectiveUrl);
        res.setPlaystoreUrl(config.getPlaystoreUrl());
        res.setReleaseNotes(config.getReleaseNotes());
        return res;
    }

    @Transactional
    public AppVersionConfig updateConfig(AppVersionUpdateRequest req) {
        AppVersionConfig config = getOrDefaultConfig();
        config.setLatestVersion(req.getLatestVersion().trim());
        if (req.getLatestVersionCode() != null) {
            config.setLatestVersionCode(req.getLatestVersionCode());
        }
        if (req.getMinSupportedVersion() != null && !req.getMinSupportedVersion().isBlank()) {
            config.setMinSupportedVersion(req.getMinSupportedVersion().trim());
        }
        if (req.getForceUpdate() != null) {
            config.setForceUpdate(req.getForceUpdate());
        }
        config.setUpdateSource(req.getUpdateSource().toUpperCase());
        if (req.getPlaystoreUrl() != null) {
            config.setPlaystoreUrl(req.getPlaystoreUrl().trim());
        }
        if (req.getCustomApkFilename() != null && !req.getCustomApkFilename().isBlank()) {
            config.setCustomApkFilename(sanitizeFilename(req.getCustomApkFilename()));
        }
        if (req.getReleaseNotes() != null) {
            config.setReleaseNotes(req.getReleaseNotes());
        }
        config.setUpdatedAt(LocalDateTime.now());
        return repository.save(config);
    }

    @Transactional
    public AppVersionConfig storeApk(MultipartFile file, String version) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("APK file is required");
        }
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        if (!original.toLowerCase().endsWith(".apk")) {
            throw new BadRequestException("Only .apk files are allowed");
        }
        String safeVersion = (version != null && !version.isBlank())
                ? version.replaceAll("[^A-Za-z0-9._-]", "")
                : "latest";
        String filename = "bwg-mobile-" + safeVersion + ".apk";

        try {
            Path apkDir = Path.of(properties.getApkDir()).toAbsolutePath().normalize();
            Files.createDirectories(apkDir);
            Path target = apkDir.resolve(filename).normalize();
            if (!target.startsWith(apkDir)) {
                throw new BadRequestException("Invalid APK filename");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BadRequestException("Failed to store APK file: " + e.getMessage());
        }

        AppVersionConfig config = getOrDefaultConfig();
        config.setCustomApkFilename(filename);
        config.setUpdateSource("CUSTOM");
        if (version != null && !version.isBlank()) {
            config.setLatestVersion(version.trim());
        }
        config.setUpdatedAt(LocalDateTime.now());
        return repository.save(config);
    }

    public Resource loadApk(String filename) {
        String targetName = "latest".equalsIgnoreCase(filename)
                ? getOrDefaultConfig().getCustomApkFilename()
                : sanitizeFilename(filename);

        if (targetName == null || targetName.isBlank()) {
            throw new ResourceNotFoundException("No custom APK configured on server");
        }

        try {
            Path apkDir = Path.of(properties.getApkDir()).toAbsolutePath().normalize();
            Path filePath = apkDir.resolve(targetName).normalize();
            if (!filePath.startsWith(apkDir) || !Files.exists(filePath)) {
                throw new ResourceNotFoundException("APK file not found: " + targetName);
            }
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException e) {
            throw new ResourceNotFoundException("APK file not found");
        }
    }

    private AppVersionConfig getOrDefaultConfig() {
        return repository.findById(1L).orElseGet(() -> {
            AppVersionConfig fallback = new AppVersionConfig();
            fallback.setId(1L);
            return fallback;
        });
    }

    private String sanitizeFilename(String filename) {
        String base = Path.of(filename).getFileName().toString();
        return base.replaceAll("[^A-Za-z0-9._-]", "");
    }

    private int compareVersions(String v1, String v2) {
        String[] p1 = v1.split("\\.");
        String[] p2 = v2.split("\\.");
        int len = Math.max(p1.length, p2.length);
        for (int i = 0; i < len; i++) {
            int n1 = i < p1.length ? parseIntSafe(p1[i]) : 0;
            int n2 = i < p2.length ? parseIntSafe(p2[i]) : 0;
            if (n1 != n2) return Integer.compare(n1, n2);
        }
        return 0;
    }

    private int parseIntSafe(String part) {
        try {
            return Integer.parseInt(part.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
