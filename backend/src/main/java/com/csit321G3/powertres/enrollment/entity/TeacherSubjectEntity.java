package com.csit321G3.powertres.enrollment.entity;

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

// One row = "this teacher handles this subject". A teacher can have many rows.
@Entity
@Table(name = "teacher_subject", uniqueConstraints = @UniqueConstraint(columnNames = { "teacher_id", "subject" }))
public class TeacherSubjectEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long teacherSubjectId;

    @ManyToOne(optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private TeacherEntity teacher;

    @Column(nullable = false)
    private String subject;

    protected TeacherSubjectEntity() {
    }

    public TeacherSubjectEntity(TeacherEntity teacher, String subject) {
        this.teacher = teacher;
        this.subject = subject;
    }

    public Long getTeacherSubjectId() {
        return teacherSubjectId;
    }

    public TeacherEntity getTeacher() {
        return teacher;
    }

    public String getSubject() {
        return subject;
    }
}