package com.pcmc.bwg.repository;

import com.pcmc.bwg.entity.AdminElectoralWard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdminElectoralWardRepository extends JpaRepository<AdminElectoralWard, Long> {
    List<AdminElectoralWard> findByParentIdAndStatusOrderByNameAsc(Long parentId, String status);
    List<AdminElectoralWard> findByStatusOrderByNameAsc(String status);
    Optional<AdminElectoralWard> findByNameIgnoreCaseAndStatus(String name, String status);
    Optional<AdminElectoralWard> findByParentIdAndNameIgnoreCaseAndStatus(Long parentId, String name, String status);
}
