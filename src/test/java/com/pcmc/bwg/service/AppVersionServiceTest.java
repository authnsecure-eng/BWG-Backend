package com.pcmc.bwg.service;

import com.pcmc.bwg.config.AppVersionProperties;
import com.pcmc.bwg.dto.AppVersionResponse;
import com.pcmc.bwg.entity.AppVersionConfig;
import com.pcmc.bwg.exception.ResourceNotFoundException;
import com.pcmc.bwg.repository.AppVersionConfigRepository;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Proxy;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class AppVersionServiceTest {

    private AppVersionConfigRepository repoWithConfig(AppVersionConfig cfg) {
        return (AppVersionConfigRepository) Proxy.newProxyInstance(
                AppVersionConfigRepository.class.getClassLoader(),
                new Class[]{AppVersionConfigRepository.class},
                (proxy, method, args) -> {
                    if ("findById".equals(method.getName())) {
                        return Optional.ofNullable(cfg);
                    }
                    return null;
                }
        );
    }

    @Test
    void checkVersion_returnsCustomDownloadUrl_whenSourceIsCustom() {
        AppVersionProperties props = new AppVersionProperties();
        props.setDownloadBaseUrl("/api/v1/app/download");

        AppVersionConfig cfg = new AppVersionConfig();
        cfg.setId(1L);
        cfg.setLatestVersion("1.2.0");
        cfg.setLatestVersionCode(3);
        cfg.setMinSupportedVersion("1.1.0");
        cfg.setForceUpdate(false);
        cfg.setUpdateSource("CUSTOM");
        cfg.setCustomApkFilename("bwg-mobile-1.2.0.apk");
        cfg.setPlaystoreUrl("https://play.google.com/store/apps/details?id=com.bwgmobile");

        AppVersionService service = new AppVersionService(repoWithConfig(cfg), props);

        AppVersionResponse res = service.checkVersion("1.0.0", 1, "https://bwg.example.com");
        assertTrue(res.isUpdateAvailable());
        assertTrue(res.isForceUpdate());
        assertEquals("CUSTOM", res.getUpdateSource());
        assertEquals("https://bwg.example.com/api/v1/app/download/bwg-mobile-1.2.0.apk", res.getDownloadUrl());
    }

    @Test
    void loadApk_rejectsMissingFile() {
        AppVersionProperties props = new AppVersionProperties();
        props.setApkDir("target/test-apk");
        AppVersionService service = new AppVersionService(repoWithConfig(null), props);

        assertThrows(ResourceNotFoundException.class, () -> service.loadApk("../../etc/passwd"));
    }
}
