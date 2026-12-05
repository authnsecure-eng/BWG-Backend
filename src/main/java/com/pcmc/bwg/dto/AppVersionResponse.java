package com.pcmc.bwg.dto;

public class AppVersionResponse {

    private boolean updateAvailable;
    private boolean forceUpdate;
    private String currentVersion;
    private String latestVersion;
    private Integer latestVersionCode;
    private String minSupportedVersion;
    private String updateSource; // PLAYSTORE or CUSTOM
    private String downloadUrl;
    private String playstoreUrl;
    private String releaseNotes;

    public boolean isUpdateAvailable() { return updateAvailable; }
    public void setUpdateAvailable(boolean updateAvailable) { this.updateAvailable = updateAvailable; }

    public boolean isForceUpdate() { return forceUpdate; }
    public void setForceUpdate(boolean forceUpdate) { this.forceUpdate = forceUpdate; }

    public String getCurrentVersion() { return currentVersion; }
    public void setCurrentVersion(String currentVersion) { this.currentVersion = currentVersion; }

    public String getLatestVersion() { return latestVersion; }
    public void setLatestVersion(String latestVersion) { this.latestVersion = latestVersion; }

    public Integer getLatestVersionCode() { return latestVersionCode; }
    public void setLatestVersionCode(Integer latestVersionCode) { this.latestVersionCode = latestVersionCode; }

    public String getMinSupportedVersion() { return minSupportedVersion; }
    public void setMinSupportedVersion(String minSupportedVersion) { this.minSupportedVersion = minSupportedVersion; }

    public String getUpdateSource() { return updateSource; }
    public void setUpdateSource(String updateSource) { this.updateSource = updateSource; }

    public String getDownloadUrl() { return downloadUrl; }
    public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }

    public String getPlaystoreUrl() { return playstoreUrl; }
    public void setPlaystoreUrl(String playstoreUrl) { this.playstoreUrl = playstoreUrl; }

    public String getReleaseNotes() { return releaseNotes; }
    public void setReleaseNotes(String releaseNotes) { this.releaseNotes = releaseNotes; }
}
