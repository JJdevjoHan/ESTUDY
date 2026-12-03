package com.csit321G3.powertres.subject.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

// One subject made by one teacher. 
@Entity
@Table(name = "subject",
        uniqueConstraints = @UniqueConstraint(columnNames = { "teacher_user_id", "name" }))
public class SubjectEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long subjectId;

    @Column(name = "teacher_user_id", nullable = false)
    private Long teacherUserId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    protected SubjectEntity() {
    }

    public SubjectEntity(Long teacherUserId, String name) {
        this.teacherUserId = teacherUserId;
        this.name = name;
    }

    public Long getSubjectId() {
        return subjectId;
    }

    public Long getTeacherUserId() {
        return teacherUserId;
    }

    public String getName() {
        return name;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}