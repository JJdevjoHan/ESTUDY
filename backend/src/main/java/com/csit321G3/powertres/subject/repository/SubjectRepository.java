package com.csit321G3.powertres.subject.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.subject.entity.SubjectEntity;

@Repository
public interface SubjectRepository extends JpaRepository<SubjectEntity, Long> {

    List<SubjectEntity> findByTeacherUserIdOrderByNameAsc(Long teacherUserId);

    boolean existsByTeacherUserIdAndNameIgnoreCase(Long teacherUserId, String name);
}