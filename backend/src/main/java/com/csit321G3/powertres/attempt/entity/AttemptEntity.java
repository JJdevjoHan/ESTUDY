package com.csit321G3.powertres.attempt.entity;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// One answer of a student in a teacher assessment. The texts are copied so the teacher can still read them later.
@Entity
@Table(name = "attempt_answer")
public class AttemptAnswerEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long answerId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private AttemptEntity attempt;

    // which teacher assessment this answer belongs to
    @Column(name = "assessment_id")
    private Long assessmentId;

    @Column(nullable = false)
    private int position;

    @Column(nullable = false, length = 1000)
    private String questionText;

    // empty when the student skipped the question
    @Column(length = 500)
    private String chosenAnswer;

    @Column(nullable = false, length = 500)
    private String correctAnswer;

    @Column(name = "is_correct", nullable = false)
    private boolean correct;

    protected AttemptAnswerEntity() {
    }

    public AttemptAnswerEntity(AttemptEntity attempt, Long assessmentId, int position, String questionText,
                               String chosenAnswer, String correctAnswer, boolean correct) {
        this.attempt = attempt;
        this.assessmentId = assessmentId;
        this.position = position;
        this.questionText = questionText;
        this.chosenAnswer = chosenAnswer;
        this.correctAnswer = correctAnswer;
        this.correct = correct;
    }

    public AttemptEntity getAttempt() { return attempt; }
    public Long getAssessmentId() { return assessmentId; }
    public int getPosition() { return position; }
    public String getQuestionText() { return questionText; }
    public String getChosenAnswer() { return chosenAnswer; }
    public String getCorrectAnswer() { return correctAnswer; }
    public boolean isCorrect() { return correct; }
}