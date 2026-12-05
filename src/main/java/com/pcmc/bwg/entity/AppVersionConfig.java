package com.pcmc.bwg.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "app_version_config")
public class AppVersionConfig {

    @Id
    private Long id = 1L;

    @Column(nullable = false, length = 20)
    private String platform = "android";

    @Column(name = "latest_version", nullable = false, length = 30)
    private String latestVersion = "1.0.0";

    @Column(name = "latest_version_code", nullable = false)
    private Integer latestVersionCode = 1;

    @Column(name = "min_supported_version", nullable = false, length = 30)
    private String minSupportedVersion = "1.0.0";

    @Column(name = "force_update", nullable = false)
    private boolean forceUpdate = false;

    @Column(name = "update_source", nullable = false, length = 20)
    private String updateSource = "PLAYSTORE";

    @Column(name = "playstore_url", length = 500)
    private String playstoreUrl;

    @Column(name = "custom_apk_filename", length = 255)
    private String customApkFilename;

    @Column(name = "release_notes", columnDefinition = "TEXT")
    private String releaseNotes;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }

    public String getLatestVersion() { return latestVersion; }
    public void setLatestVersion(String latestVersion) { this.latestVersion = latestVersion; }

    public Integer getLatestVersionCode() { return latestVersionCode; }
    public void setLatestVersionCode(Integer latestVersionCode) { this.latestVersionCode = latestVersionCode; }

    public String getMinSupportedVersion() { return minSupportedVersion; }
    public void setMinSupportedVersion(String minSupportedVersion) { this.minSupportedVersion = minSupportedVersion; }

    public boolean isForceUpdate() { return forceUpdate; }
    public void setForceUpdate(boolean forceUpdate) { this.forceUpdate = forceUpdate; }

    public String getUpdateSource() { return updateSource; }
    public void setUpdateSource(String updateSource) { this.updateSource = updateSource; }

    public String getPlaystoreUrl() { return playstoreUrl; }
    public void setPlaystoreUrl(String playstoreUrl) { this.playstoreUrl = playstoreUrl; }

    public String getCustomApkFilename() { return customApkFilename; }
    public void setCustomApkFilename(String customApkFilename) { this.customApkFilename = customApkFilename; }

    public String getReleaseNotes() { return releaseNotes; }
    public void setReleaseNotes(String releaseNotes) { this.releaseNotes = releaseNotes; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
