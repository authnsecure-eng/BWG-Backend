package com.pcmc.bwg.controller;

import com.pcmc.bwg.dto.*;
import com.pcmc.bwg.service.SurveyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/v1/surveys", "/api/surveys"})
@CrossOrigin(origins = "*")
public class SurveyController {

    private final SurveyService surveyService;

    public SurveyController(SurveyService surveyService) {
        this.surveyService = surveyService;
    }

    @PostMapping
    public ResponseEntity<SurveyResponseDto> createSurvey(@Valid @RequestBody SurveyCreateRequest request,
                                                           Authentication authentication) {
        SurveyResponseDto response = surveyService.createSurvey(request, userId(authentication), isAdmin(authentication));
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<?> getSurveys(
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "zone", required = false) String zone,
            @RequestParam(value = "ward", required = false) String ward,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "page", required = false) Integer page,
            @RequestParam(value = "size", required = false) Integer size,
            Authentication authentication) {
        if (page != null) {
            return ResponseEntity.ok(surveyService.getSurveysPaged(
                    category, status, zone, ward, search,
                    userId(authentication), isAdmin(authentication),
                    page, size != null ? size : 20));
        }
        List<SurveyResponseDto> surveys = surveyService.getSurveys(category, status, zone, ward, search,
                userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(surveys);
    }

    @GetMapping("/check-duplicate")
    public ResponseEntity<java.util.Map<String, Object>> checkDuplicateSociety(
            @RequestParam("societyName") String societyName,
            @RequestParam("zone") String zone,
            @RequestParam("ward") String ward,
            @RequestParam(value = "electoralWard", required = false) String electoralWard,
            @RequestParam(value = "beat", required = false) String beat,
            @RequestParam(value = "excludeId", required = false) String excludeId) {
        boolean duplicate = surveyService.isDuplicateSociety(societyName, zone, ward, electoralWard, beat, excludeId);
        return ResponseEntity.ok(java.util.Map.of(
                "duplicate", duplicate,
                "message", duplicate
                        ? "A survey for this society in the same zone, ward, electoral ward, and beat already exists."
                        : ""
        ));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats(
            @RequestParam(value = "year", required = false) String year,
            @RequestParam(value = "month", required = false) String month,
            @RequestParam(value = "zone", required = false) String zone,
            @RequestParam(value = "ward", required = false) String ward,
            Authentication authentication) {
        DashboardStatsDto stats = surveyService.getDashboardStats(year, month, zone, ward,
                userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SurveyResponseDto> getSurveyById(@PathVariable("id") String id,
                                                            Authentication authentication) {
        SurveyResponseDto survey = surveyService.getSurveyById(id, userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(survey);
    }

    @PutMapping("/{id}/waste-visit")
    public ResponseEntity<SurveyResponseDto> updateWasteVisit(
            @PathVariable("id") String id,
            @Valid @RequestBody WasteVisitUpdateRequest request,
            Authentication authentication) {
        SurveyResponseDto updated = surveyService.updateWasteVisit(id, request, userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/cpcb")
    public ResponseEntity<SurveyResponseDto> updateCpcb(
            @PathVariable("id") String id,
            @RequestBody CPCBUpdateRequest request,
            Authentication authentication) {
        SurveyResponseDto updated = surveyService.updateCpcb(id, request, userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{id}/qr")
    public ResponseEntity<QRCodeResponseDto> getQrCode(@PathVariable("id") String id,
                                                        Authentication authentication) {
        QRCodeResponseDto qrCode = surveyService.getQrCode(id, userId(authentication), isAdmin(authentication));
        return ResponseEntity.ok(qrCode);
    }

    @GetMapping(value = "/{id}/qr/download", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> downloadQrCode(@PathVariable("id") String id,
                                                  Authentication authentication) {
        byte[] pngBytes = surveyService.getQrCodePngBytes(id, userId(authentication), isAdmin(authentication));
        if (pngBytes == null) {
            return ResponseEntity.notFound().build();
        }
        String safeId = id.replaceAll("[^A-Za-z0-9_-]", "");
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"PCMC-QR-" + safeId + ".png\"")
                .header(HttpHeaders.CONTENT_TYPE, MediaType.IMAGE_PNG_VALUE)
                .body(pngBytes);
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    private Long userId(Authentication authentication) {
        try {
            return Long.valueOf(authentication.getName());
        } catch (NumberFormatException ex) {
            throw new IllegalStateException("Authenticated account has an invalid identifier", ex);
        }
    }
}
