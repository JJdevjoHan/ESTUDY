package com.csit321G3.powertres.assessment.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.csit321G3.powertres.subject.entity.SubjectEntity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

// One quiz made by a teacher. It always belongs to one subject.
@Entity
@Table(name = "assessment")
public class AssessmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long assessmentId;

    @Column(name = "teacher_user_id", nullable = false)
    private Long teacherUserId;

    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "subject_id", nullable = false)
    private SubjectEntity subject;

    @Column(nullable = false)
    private String title;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "assessment", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<AssessmentQuestionEntity> questions = new ArrayList<>();

    protected AssessmentEntity() {
    }

    public AssessmentEntity(Long teacherUserId, SubjectEntity subject, String title) {
        this.teacherUserId = teacherUserId;
        this.subject = subject;
        this.title = title;
    }

    public void addQuestion(AssessmentQuestionEntity question) {
        question.setAssessment(this);
        questions.add(question);
    }

    public Long getAssessmentId() {
        return assessmentId;
    }

    public Long getTeacherUserId() {
        return teacherUserId;
    }

    public SubjectEntity getSubject() {
        return subject;
    }

    public String getTitle() {
        return title;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<AssessmentQuestionEntity> getQuestions() {
        return questions;
    }
}