package com.csit321G3.powertres.enrollment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.enrollment.entity.EnrollmentEntity;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;

@Repository
public interface EnrollmentRepository extends JpaRepository<EnrollmentEntity, Long> {

    Optional<EnrollmentEntity> findByStudentAndSubject(StudentEntity student, String subject);

    List<EnrollmentEntity> findByTeacher(TeacherEntity teacher);

    List<EnrollmentEntity> findAllByOrderByEnrollmentIdDesc();
}