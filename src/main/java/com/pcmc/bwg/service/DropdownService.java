package com.pcmc.bwg.service;

import com.pcmc.bwg.dto.DropdownOptionDto;
import com.pcmc.bwg.entity.AdminAdministrativeWard;
import com.pcmc.bwg.entity.AdminBeat;
import com.pcmc.bwg.entity.AdminElectoralWard;
import com.pcmc.bwg.entity.AdminZone;
import com.pcmc.bwg.entity.DropdownOption;
import com.pcmc.bwg.repository.AdminAdministrativeWardRepository;
import com.pcmc.bwg.repository.AdminBeatRepository;
import com.pcmc.bwg.repository.AdminElectoralWardRepository;
import com.pcmc.bwg.repository.AdminZoneRepository;
import com.pcmc.bwg.repository.DropdownRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DropdownService {

    private static final String STATUS_ACTIVE = "ACTIVE";

    private final DropdownRepository dropdownRepository;
    private final AdminZoneRepository adminZoneRepository;
    private final AdminAdministrativeWardRepository adminWardRepository;
    private final AdminElectoralWardRepository adminElectoralWardRepository;
    private final AdminBeatRepository adminBeatRepository;

    public DropdownService(DropdownRepository dropdownRepository,
                           AdminZoneRepository adminZoneRepository,
                           AdminAdministrativeWardRepository adminWardRepository,
                           AdminElectoralWardRepository adminElectoralWardRepository,
                           AdminBeatRepository adminBeatRepository) {
        this.dropdownRepository = dropdownRepository;
        this.adminZoneRepository = adminZoneRepository;
        this.adminWardRepository = adminWardRepository;
        this.adminElectoralWardRepository = adminElectoralWardRepository;
        this.adminBeatRepository = adminBeatRepository;
    }

    @Transactional(readOnly = true)
    public List<DropdownOptionDto> getDropdownOptions(String group, String parentValue) {
        return getDropdownOptions(group, parentValue, null);
    }

    /**
     * ZONE, WARD, ELECTORAL_WARD and BEAT read live from the admin backend's
     * master tables (zones -> administrative_wards -> electoral_wards -> beats).
     */
    @Transactional(readOnly = true)
    public List<DropdownOptionDto> getDropdownOptions(String group, String parentValue, Long parentId) {
        if ("ZONE".equalsIgnoreCase(group)) {
            return liveZoneOptions();
        }
        if ("WARD".equalsIgnoreCase(group)) {
            return liveWardOptions(parentValue, parentId);
        }
        if ("ELECTORAL_WARD".equalsIgnoreCase(group)) {
            return liveElectoralWardOptions(parentValue, parentId);
        }
        if ("BEAT".equalsIgnoreCase(group)) {
            return liveBeatOptions(parentValue, parentId);
        }

        List<DropdownOption> list;
        if (parentValue != null && !parentValue.isBlank()) {
            list = dropdownRepository.findByCategoryGroupAndParentValueAndActiveTrueOrderBySortOrderAsc(group, parentValue);
        } else {
            list = dropdownRepository.findByCategoryGroupAndActiveTrueOrderBySortOrderAsc(group);
        }

        return list.stream()
                .map(opt -> DropdownOptionDto.builder()
                        .id(opt.getId())
                        .label(opt.getOptionLabel())
                        .value(opt.getOptionValue())
                        .group(opt.getCategoryGroup())
                        .parentValue(opt.getParentValue())
                        .build())
                .collect(Collectors.toList());
    }

    private List<DropdownOptionDto> liveZoneOptions() {
        return adminZoneRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE).stream()
                .map(z -> DropdownOptionDto.builder()
                        .id(z.getId())
                        .label(z.getName())
                        .value(z.getName())
                        .group("ZONE")
                        .build())
                .collect(Collectors.toList());
    }

    private List<DropdownOptionDto> liveWardOptions(String zoneName, Long zoneId) {
        Map<Long, String> zoneNamesById = adminZoneRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE).stream()
                .collect(Collectors.toMap(AdminZone::getId, AdminZone::getName, (a, b) -> a));

        List<AdminAdministrativeWard> wards;
        if (zoneId != null) {
            wards = adminWardRepository.findByParentIdAndStatusOrderByNameAsc(zoneId, STATUS_ACTIVE);
        } else if (zoneName != null && !zoneName.isBlank()) {
            Optional<AdminZone> zone = adminZoneRepository.findByNameIgnoreCaseAndStatus(zoneName.trim(), STATUS_ACTIVE);
            if (zone.isEmpty()) {
                return List.of();
            }
            wards = adminWardRepository.findByParentIdAndStatusOrderByNameAsc(zone.get().getId(), STATUS_ACTIVE);
        } else {
            wards = adminWardRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE);
        }

        return wards.stream()
                .map(w -> DropdownOptionDto.builder()
                        .id(w.getId())
                        .label(w.getName())
                        .value(w.getName())
                        .group("WARD")
                        .parentId(w.getParentId())
                        .parentValue(zoneNamesById.getOrDefault(w.getParentId(), zoneName))
                        .build())
                .collect(Collectors.toList());
    }

    private List<DropdownOptionDto> liveElectoralWardOptions(String wardName, Long wardId) {
        Map<Long, String> wardNamesById = adminWardRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE).stream()
                .collect(Collectors.toMap(AdminAdministrativeWard::getId, AdminAdministrativeWard::getName, (a, b) -> a));

        List<AdminElectoralWard> electoralWards;
        if (wardId != null) {
            electoralWards = adminElectoralWardRepository.findByParentIdAndStatusOrderByNameAsc(wardId, STATUS_ACTIVE);
        } else if (wardName != null && !wardName.isBlank()) {
            Optional<AdminAdministrativeWard> ward = adminWardRepository.findByNameIgnoreCaseAndStatus(wardName.trim(), STATUS_ACTIVE);
            if (ward.isEmpty()) {
                return List.of();
            }
            electoralWards = adminElectoralWardRepository.findByParentIdAndStatusOrderByNameAsc(ward.get().getId(), STATUS_ACTIVE);
        } else {
            electoralWards = adminElectoralWardRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE);
        }

        return electoralWards.stream()
                .map(ew -> DropdownOptionDto.builder()
                        .id(ew.getId())
                        .label(ew.getName())
                        .value(ew.getName())
                        .group("ELECTORAL_WARD")
                        .parentId(ew.getParentId())
                        .parentValue(wardNamesById.getOrDefault(ew.getParentId(), wardName))
                        .build())
                .collect(Collectors.toList());
    }

    private List<DropdownOptionDto> liveBeatOptions(String electoralWardName, Long electoralWardId) {
        Map<Long, String> ewNamesById = adminElectoralWardRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE).stream()
                .collect(Collectors.toMap(AdminElectoralWard::getId, AdminElectoralWard::getName, (a, b) -> a));

        List<AdminBeat> beats;
        if (electoralWardId != null) {
            beats = adminBeatRepository.findByParentIdAndStatusOrderByNameAsc(electoralWardId, STATUS_ACTIVE);
        } else if (electoralWardName != null && !electoralWardName.isBlank()) {
            Optional<AdminElectoralWard> ew = adminElectoralWardRepository.findByNameIgnoreCaseAndStatus(electoralWardName.trim(), STATUS_ACTIVE);
            if (ew.isEmpty()) {
                return List.of();
            }
            beats = adminBeatRepository.findByParentIdAndStatusOrderByNameAsc(ew.get().getId(), STATUS_ACTIVE);
        } else {
            beats = adminBeatRepository.findByStatusOrderByNameAsc(STATUS_ACTIVE);
        }

        return beats.stream()
                .map(b -> DropdownOptionDto.builder()
                        .id(b.getId())
                        .label(b.getName())
                        .value(b.getName())
                        .group("BEAT")
                        .parentId(b.getParentId())
                        .parentValue(ewNamesById.getOrDefault(b.getParentId(), electoralWardName))
                        .build())
                .collect(Collectors.toList());
    }

    private volatile Map<String, List<DropdownOptionDto>> cachedStaticDropdowns;
    private volatile long staticCacheExpiresAtMs = 0L;

    @Transactional(readOnly = true)
    public Map<String, List<DropdownOptionDto>> getAllDropdowns() {
        long now = System.currentTimeMillis();
        Map<String, List<DropdownOptionDto>> staticMap = this.cachedStaticDropdowns;
        if (staticMap == null || now >= staticCacheExpiresAtMs) {
            List<DropdownOption> allOptions = dropdownRepository.findAll();
            Map<String, List<DropdownOptionDto>> built = new HashMap<>();

            for (DropdownOption opt : allOptions) {
                if (Boolean.TRUE.equals(opt.getActive())) {
                    DropdownOptionDto dto = DropdownOptionDto.builder()
                            .id(opt.getId())
                            .label(opt.getOptionLabel())
                            .value(opt.getOptionValue())
                            .group(opt.getCategoryGroup())
                            .parentValue(opt.getParentValue())
                            .build();

                    built.computeIfAbsent(opt.getCategoryGroup(), k -> new ArrayList<>()).add(dto);
                }
            }
            this.cachedStaticDropdowns = built;
            this.staticCacheExpiresAtMs = now + 300_000L; // 5-minute TTL for static options only
            staticMap = built;
        }

        // Always read live admin master tables so new/updated Zones, Wards, Electoral Wards & Beats appear immediately
        Map<String, List<DropdownOptionDto>> result = new HashMap<>(staticMap);
        result.put("ZONE", liveZoneOptions());
        result.put("WARD", liveWardOptions(null, null));
        result.put("ELECTORAL_WARD", liveElectoralWardOptions(null, null));
        result.put("BEAT", liveBeatOptions(null, null));
        return result;
    }
}
