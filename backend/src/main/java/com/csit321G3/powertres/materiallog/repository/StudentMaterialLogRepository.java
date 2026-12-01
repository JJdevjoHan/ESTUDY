package com.csit321G3.powertres.materiallog.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.materiallog.entity.StudentMaterialLogEntity;

@Repository
public interface StudentMaterialLogRepository extends JpaRepository<StudentMaterialLogEntity, Long> {

    List<StudentMaterialLogEntity> findByStudentStudentIdOrderByAccessDateDesc(Long studentId);

    Optional<StudentMaterialLogEntity> findByStudentStudentIdAndMaterialMaterialId(Long studentId, Long materialId);
}
