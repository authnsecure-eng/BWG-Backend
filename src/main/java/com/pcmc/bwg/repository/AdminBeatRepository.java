package com.pcmc.bwg.repository;

import com.pcmc.bwg.entity.AdminBeat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdminBeatRepository extends JpaRepository<AdminBeat, Long> {
    List<AdminBeat> findByParentIdAndStatusOrderByNameAsc(Long parentId, String status);
    List<AdminBeat> findByStatusOrderByNameAsc(String status);
    Optional<AdminBeat> findByNameIgnoreCaseAndStatus(String name, String status);
    Optional<AdminBeat> findByParentIdAndNameIgnoreCaseAndStatus(Long parentId, String name, String status);
}
