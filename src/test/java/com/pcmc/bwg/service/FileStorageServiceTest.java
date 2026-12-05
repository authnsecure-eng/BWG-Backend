package com.pcmc.bwg.service;

import com.pcmc.bwg.config.FileStorageProperties;
import com.pcmc.bwg.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void store_rejectsDisallowedExtensions() {
        FileStorageProperties props = new FileStorageProperties();
        props.setProvider("local");
        props.setUploadDir(tempDir.toString());
        props.setBaseUrl("/files/photos");

        FileStorageService service = new FileStorageService(props);
        MockMultipartFile htmlFile = new MockMultipartFile(
                "file", "evil.html", "text/html", "<script>alert(1)</script>".getBytes());

        assertThrows(BadRequestException.class, () -> service.store(htmlFile));
    }

    @Test
    void store_savesValidImageLocally_andSwitchesProvider() {
        FileStorageProperties props = new FileStorageProperties();
        props.setProvider("local");
        props.setUploadDir(tempDir.toString());
        props.setBaseUrl("/files/photos");

        FileStorageService service = new FileStorageService(props);
        assertEquals("local", service.getActiveProvider());

        MockMultipartFile jpgFile = new MockMultipartFile(
                "file", "site.jpg", "image/jpeg", new byte[]{1, 2, 3, 4});
        String url = service.store(jpgFile, "surveys");
        assertNotNull(url);
        assertTrue(url.startsWith("/files/photos/surveys/"));
        assertTrue(url.endsWith(".jpg"));

        props.setProvider("s3");
        assertEquals("s3", service.getActiveProvider());
    }
}
