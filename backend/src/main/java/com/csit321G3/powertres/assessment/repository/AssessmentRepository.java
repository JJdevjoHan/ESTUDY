package com.csit321G3.powertres.assessment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.assessment.entity.AssessmentEntity;

@Repository
public interface AssessmentRepository extends JpaRepository<AssessmentEntity, Long> {
    List<AssessmentEntity> findAllByOrderByCreatedAtDesc();
    List<AssessmentEntity> findByTeacherUserIdOrderByCreatedAtDesc(Long teacherUserId);

    boolean existsBySubjectSubjectId(Long subjectId);
}