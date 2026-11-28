package com.csit321G3.powertres.recheck.entity;

import java.time.LocalDateTime;

import com.csit321G3.powertres.attempt.entity.AttemptEntity;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// ERD: RecheckRequest (RequestID, StudentID, AttemptID, TeacherID, Reason, Status, DateRequested)
@Entity
@Table(name = "recheck_request")
public class RecheckRequestEntity {

    public static final String PENDING = "Pending";
    public static final String APPROVED = "Approved";
    public static final String REJECTED = "Rejected";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requestId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private StudentEntity student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false)
    private AttemptEntity attempt;

    // the teacher who reviewed it; empty while the request is Pending
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id")
    private TeacherEntity teacher;

    @Column(nullable = false, length = 1000)
    private String reason;

    // optional, e.g. "Q5, Q7"
    @Column(length = 255)
    private String questions;

    @Column(nullable = false)
    private String status = PENDING;

    @Column(length = 1000)
    private String teacherNote;

    @Column(nullable = false)
    private LocalDateTime dateRequested = LocalDateTime.now();

    private LocalDateTime dateResolved;

    protected RecheckRequestEntity() {
    }

    public RecheckRequestEntity(StudentEntity student, AttemptEntity attempt, String reason, String questions) {
        this.student = student;
        this.attempt = attempt;
        this.reason = reason;
        this.questions = questions;
    }

    public Long getRequestId() { return requestId; }
    public StudentEntity getStudent() { return student; }
    public AttemptEntity getAttempt() { return attempt; }
    public TeacherEntity getTeacher() { return teacher; }
    public void setTeacher(TeacherEntity teacher) { this.teacher = teacher; }
    public String getReason() { return reason; }
    public String getQuestions() { return questions; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getTeacherNote() { return teacherNote; }
    public void setTeacherNote(String teacherNote) { this.teacherNote = teacherNote; }
    public LocalDateTime getDateRequested() { return dateRequested; }
    public LocalDateTime getDateResolved() { return dateResolved; }
    public void setDateResolved(LocalDateTime dateResolved) { this.dateResolved = dateResolved; }
}
