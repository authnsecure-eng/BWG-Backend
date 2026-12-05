package com.pcmc.bwg.controller;

import com.pcmc.bwg.service.FileStorageService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping({"/api/v1/media", "/api/media"})
public class MediaController {

    private final FileStorageService fileStorageService;

    public MediaController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadMedia(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", required = false) String folder) {
        String url = fileStorageService.store(file, folder);
        return ResponseEntity.ok(Map.of(
                "url", url != null ? url : "",
                "provider", fileStorageService.getActiveProvider(),
                "size", file.getSize()
        ));
    }
}
