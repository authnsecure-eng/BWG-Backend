package com.pcmc.bwg.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.version")
public class AppVersionProperties {

    private String apkDir = "uploads/apk";
    private String downloadBaseUrl = "/api/v1/app/download";

    public String getApkDir() {
        return apkDir;
    }

    public void setApkDir(String apkDir) {
        this.apkDir = apkDir;
    }

    public String getDownloadBaseUrl() {
        return downloadBaseUrl;
    }

    public void setDownloadBaseUrl(String downloadBaseUrl) {
        this.downloadBaseUrl = downloadBaseUrl;
    }
}
