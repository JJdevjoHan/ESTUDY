package com.csit321G3.powertres.enrollment.entity;

import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

// One row = "this student is enrolled under this teacher for this subject".
// A student can have only one teacher per subject (unique student + subject).
@Entity
@Table(name = "enrollment", uniqueConstraints = @UniqueConstraint(columnNames = { "student_id", "subject" }))
public class EnrollmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long enrollmentId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @ManyToOne(optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private TeacherEntity teacher;

    @Column(nullable = false)
    private String subject;

    protected EnrollmentEntity() {
    }

    public EnrollmentEntity(StudentEntity student, TeacherEntity teacher, String subject) {
        this.student = student;
        this.teacher = teacher;
        this.subject = subject;
    }

    public Long getEnrollmentId() {
        return enrollmentId;
    }

    public StudentEntity getStudent() {
        return student;
    }

    public TeacherEntity getTeacher() {
        return teacher;
    }

    public String getSubject() {
        return subject;
    }
}