package com.csit321G3.powertres.enrollment.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.enrollment.entity.TeacherSubjectEntity;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;

@Repository
public interface TeacherSubjectRepository extends JpaRepository<TeacherSubjectEntity, Long> {

    List<TeacherSubjectEntity> findByTeacher(TeacherEntity teacher);

    boolean existsByTeacherAndSubject(TeacherEntity teacher, String subject);
}