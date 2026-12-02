package com.csit321G3.powertres.materiallog.entity;

import java.time.LocalDateTime;

import com.csit321G3.powertres.material.entity.LearningMaterialEntity;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

// ERD: StudentMaterialLog (LogID, StudentID, MaterialID, AccessDate)
// One row = "this student marked this material as reviewed" (a student can only review a material once).
@Entity
@Table(name = "student_material_log",
        uniqueConstraints = @UniqueConstraint(columnNames = { "student_id", "material_id" }))
public class StudentMaterialLogEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long logId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false)
    private LearningMaterialEntity material;

    @Column(nullable = false)
    private LocalDateTime accessDate = LocalDateTime.now();

    protected StudentMaterialLogEntity() {
    }

    public StudentMaterialLogEntity(StudentEntity student, LearningMaterialEntity material) {
        this.student = student;
        this.material = material;
    }

    public Long getLogId() { return logId; }
    public StudentEntity getStudent() { return student; }
    public LearningMaterialEntity getMaterial() { return material; }
    public LocalDateTime getAccessDate() { return accessDate; }
}
