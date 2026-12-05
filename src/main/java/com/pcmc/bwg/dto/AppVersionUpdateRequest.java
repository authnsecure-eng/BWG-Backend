package com.pcmc.bwg.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class AppVersionUpdateRequest {

    @NotBlank(message = "Latest version is required")
    private String latestVersion;

    private Integer latestVersionCode;

    private String minSupportedVersion;

    private Boolean forceUpdate;

    @NotBlank(message = "Update source is required (PLAYSTORE or CUSTOM)")
    @Pattern(regexp = "^(PLAYSTORE|CUSTOM)$", message = "updateSource must be PLAYSTORE or CUSTOM")
    private String updateSource;

    private String playstoreUrl;

    private String customApkFilename;

    private String releaseNotes;

    public String getLatestVersion() { return latestVersion; }
    public void setLatestVersion(String latestVersion) { this.latestVersion = latestVersion; }

    public Integer getLatestVersionCode() { return latestVersionCode; }
    public void setLatestVersionCode(Integer latestVersionCode) { this.latestVersionCode = latestVersionCode; }

    public String getMinSupportedVersion() { return minSupportedVersion; }
    public void setMinSupportedVersion(String minSupportedVersion) { this.minSupportedVersion = minSupportedVersion; }

    public Boolean getForceUpdate() { return forceUpdate; }
    public void setForceUpdate(Boolean forceUpdate) { this.forceUpdate = forceUpdate; }

    public String getUpdateSource() { return updateSource; }
    public void setUpdateSource(String updateSource) { this.updateSource = updateSource; }

    public String getPlaystoreUrl() { return playstoreUrl; }
    public void setPlaystoreUrl(String playstoreUrl) { this.playstoreUrl = playstoreUrl; }

    public String getCustomApkFilename() { return customApkFilename; }
    public void setCustomApkFilename(String customApkFilename) { this.customApkFilename = customApkFilename; }

    public String getReleaseNotes() { return releaseNotes; }
    public void setReleaseNotes(String releaseNotes) { this.releaseNotes = releaseNotes; }
}
