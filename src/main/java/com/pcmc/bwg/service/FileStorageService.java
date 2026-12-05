package com.pcmc.bwg.service;

import com.pcmc.bwg.config.FileStorageProperties;
import com.pcmc.bwg.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".webp", ".pdf");
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"
    );

    private static final DateTimeFormatter AMZ_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");
    private static final DateTimeFormatter DATE_STAMP_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final FileStorageProperties fileStorageProperties;
    private final HttpClient httpClient;

    public FileStorageService(FileStorageProperties fileStorageProperties) {
        this.fileStorageProperties = fileStorageProperties;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public String getActiveProvider() {
        String provider = fileStorageProperties.getProvider();
        return "s3".equalsIgnoreCase(provider) ? "s3" : "local";
    }

    public String store(MultipartFile file) {
        return store(file, null);
    }

    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String extension = validateAndExtractExtension(file);
        String storedName = UUID.randomUUID() + extension;
        String safeFolder = sanitizeFolder(folder);

        if ("s3".equals(getActiveProvider())) {
            return storeToS3(file, safeFolder, storedName);
        }
        return storeLocal(file, safeFolder, storedName);
    }

    private String storeLocal(MultipartFile file, String folder, String storedName) {
        try {
            Path baseDir = Path.of(fileStorageProperties.getUploadDir()).toAbsolutePath().normalize();
            Path targetDir = folder.isEmpty() ? baseDir : baseDir.resolve(folder).normalize();
            if (!targetDir.startsWith(baseDir)) {
                throw new BadRequestException("Invalid upload folder path");
            }
            Files.createDirectories(targetDir);
            Path target = targetDir.resolve(storedName).normalize();
            if (!target.startsWith(baseDir)) {
                throw new BadRequestException("Invalid target file path");
            }
            file.transferTo(target);
        } catch (IOException e) {
            log.error("Failed to store uploaded media locally, storedName: {}", storedName, e);
            throw new BadRequestException("Failed to store uploaded media: " + e.getMessage());
        }

        String relativePath = folder.isEmpty() ? storedName : folder + "/" + storedName;
        log.debug("Stored uploaded media locally as: {}", relativePath);
        return fileStorageProperties.getBaseUrl() + "/" + relativePath;
    }

    private String storeToS3(MultipartFile file, String folder, String storedName) {
        FileStorageProperties.S3Properties s3 = fileStorageProperties.getS3();
        if (isBlank(s3.getBucket()) || isBlank(s3.getAccessKey()) || isBlank(s3.getSecretKey())) {
            throw new BadRequestException("AWS S3 storage is selected, but bucket/credentials are not configured.");
        }

        String prefix = isBlank(s3.getPrefix()) ? "" : s3.getPrefix().replaceAll("^/+|/+$", "");
        StringBuilder keyBuilder = new StringBuilder();
        if (!prefix.isEmpty()) keyBuilder.append(prefix).append('/');
        if (!folder.isEmpty()) keyBuilder.append(folder).append('/');
        keyBuilder.append(storedName);
        String objectKey = keyBuilder.toString();

        String region = isBlank(s3.getRegion()) ? "ap-south-1" : s3.getRegion().trim();
        String host = isBlank(s3.getEndpoint())
                ? s3.getBucket().trim() + ".s3." + region + ".amazonaws.com"
                : URI.create(s3.getEndpoint().trim()).getHost();
        String baseEndpoint = isBlank(s3.getEndpoint())
                ? "https://" + host
                : s3.getEndpoint().trim().replaceAll("/+$", "") + "/" + s3.getBucket().trim();
        String targetUrl = baseEndpoint + "/" + objectKey;

        try {
            byte[] payload = file.getBytes();
            String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";

            ZonedDateTime now = ZonedDateTime.now(ZoneOffset.UTC);
            String amzDate = AMZ_DATE_FMT.format(now);
            String dateStamp = DATE_STAMP_FMT.format(now);
            String payloadHash = sha256Hex(payload);

            String canonicalUri = URI.create(targetUrl).getRawPath();
            String canonicalHeaders = "content-type:" + contentType + "\n"
                    + "host:" + host + "\n"
                    + "x-amz-content-sha256:" + payloadHash + "\n"
                    + "x-amz-date:" + amzDate + "\n";
            String signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

            String canonicalRequest = "PUT\n"
                    + canonicalUri + "\n"
                    + "\n"
                    + canonicalHeaders + "\n"
                    + signedHeaders + "\n"
                    + payloadHash;

            String credentialScope = dateStamp + "/" + region + "/s3/aws4_request";
            String stringToSign = "AWS4-HMAC-SHA256\n"
                    + amzDate + "\n"
                    + credentialScope + "\n"
                    + sha256Hex(canonicalRequest.getBytes(StandardCharsets.UTF_8));

            byte[] signingKey = getSignatureKey(s3.getSecretKey(), dateStamp, region, "s3");
            String signature = bytesToHex(hmacSha256(signingKey, stringToSign));

            String authorizationHeader = "AWS4-HMAC-SHA256 Credential=" + s3.getAccessKey() + "/" + credentialScope
                    + ", SignedHeaders=" + signedHeaders
                    + ", Signature=" + signature;

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(targetUrl))
                    .timeout(Duration.ofSeconds(30))
                    .header("Content-Type", contentType)
                    .header("x-amz-date", amzDate)
                    .header("x-amz-content-sha256", payloadHash)
                    .header("Authorization", authorizationHeader)
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(payload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("S3 upload failed with status {}: {}", response.statusCode(), response.body());
                throw new BadRequestException("S3 media upload failed with status " + response.statusCode());
            }

            if (!isBlank(s3.getPublicBaseUrl())) {
                return s3.getPublicBaseUrl().trim().replaceAll("/+$", "") + "/" + objectKey;
            }
            return targetUrl;
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to upload media to S3, key: {}", objectKey, e);
            throw new BadRequestException("Failed to upload media to S3: " + e.getMessage());
        }
    }

    private static final long MAX_MEDIA_BYTES = 10L * 1024 * 1024; // 10 MB limit for photos/PDFs

    private String validateAndExtractExtension(MultipartFile file) {
        if (file.getSize() > MAX_MEDIA_BYTES) {
            throw new BadRequestException("Media file exceeds the 10 MB maximum allowed size.");
        }
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().trim();
        int dotIdx = original.lastIndexOf('.');
        String extension = dotIdx >= 0 ? original.substring(dotIdx).toLowerCase(Locale.ROOT) : "";

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Unsupported file type. Allowed extensions: " + ALLOWED_EXTENSIONS);
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.isBlank()
                && !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("Unsupported file content type: " + contentType);
        }
        return extension;
    }

    private String sanitizeFolder(String folder) {
        if (folder == null || folder.isBlank()) {
            return "";
        }
        return folder.trim().replaceAll("[^A-Za-z0-9_-]", "");
    }

    private boolean isBlank(String val) {
        return val == null || val.trim().isEmpty();
    }

    private static String sha256Hex(byte[] data) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        return bytesToHex(digest.digest(data));
    }

    private static byte[] hmacSha256(byte[] key, String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }

    private static byte[] getSignatureKey(String key, String dateStamp, String regionName, String serviceName) throws Exception {
        byte[] kSecret = ("AWS4" + key).getBytes(StandardCharsets.UTF_8);
        byte[] kDate = hmacSha256(kSecret, dateStamp);
        byte[] kRegion = hmacSha256(kDate, regionName);
        byte[] kService = hmacSha256(kRegion, serviceName);
        return hmacSha256(kService, "aws4_request");
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
