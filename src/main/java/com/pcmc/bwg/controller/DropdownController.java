package com.pcmc.bwg.controller;

import com.pcmc.bwg.dto.DropdownOptionDto;
import com.pcmc.bwg.service.DropdownService;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/v1/dropdowns", "/api/dropdowns"})
@CrossOrigin(origins = "*")
public class DropdownController {

    private final DropdownService dropdownService;

    public DropdownController(DropdownService dropdownService) {
        this.dropdownService = dropdownService;
    }

    @GetMapping("/all")
    public ResponseEntity<Map<String, List<DropdownOptionDto>>> getAllDropdowns() {
        Map<String, List<DropdownOptionDto>> dropdowns = dropdownService.getAllDropdowns();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(dropdowns);
    }

    @GetMapping("/options")
    public ResponseEntity<List<DropdownOptionDto>> getDropdownOptions(
            @RequestParam("group") String group,
            @RequestParam(value = "parentValue", required = false) String parentValue,
            @RequestParam(value = "parentId", required = false) Long parentId) {
        List<DropdownOptionDto> options = dropdownService.getDropdownOptions(group, parentValue, parentId);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(options);
    }

    @GetMapping("/wards")
    public ResponseEntity<List<DropdownOptionDto>> getWardsByZone(
            @RequestParam(value = "zone", required = false) String zone,
            @RequestParam(value = "zoneId", required = false) Long zoneId) {
        List<DropdownOptionDto> wards = dropdownService.getDropdownOptions("WARD", zone, zoneId);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(wards);
    }

    @GetMapping("/electoral-wards")
    public ResponseEntity<List<DropdownOptionDto>> getElectoralWardsByWard(
            @RequestParam(value = "ward", required = false) String ward,
            @RequestParam(value = "wardId", required = false) Long wardId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(dropdownService.getDropdownOptions("ELECTORAL_WARD", ward, wardId));
    }

    @GetMapping("/beats")
    public ResponseEntity<List<DropdownOptionDto>> getBeatsByElectoralWard(
            @RequestParam(value = "electoralWard", required = false) String electoralWard,
            @RequestParam(value = "electoralWardId", required = false) Long electoralWardId) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(dropdownService.getDropdownOptions("BEAT", electoralWard, electoralWardId));
    }
}
