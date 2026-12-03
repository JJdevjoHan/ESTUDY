package com.csit321G3.powertres.assessment.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// One multiple choice question inside an assessment. answerIndex is 0 to 3 (A to D).
@Entity
@Table(name = "assessment_question")
public class AssessmentQuestionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long questionId;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "assessment_id", nullable = false)
    private AssessmentEntity assessment;

    @Column(nullable = false)
    private int position;

    @Column(nullable = false, length = 1000)
    private String text;

    @Column(nullable = false, length = 500)
    private String choiceA;

    @Column(nullable = false, length = 500)
    private String choiceB;

    @Column(nullable = false, length = 500)
    private String choiceC;

    @Column(nullable = false, length = 500)
    private String choiceD;

    @Column(nullable = false)
    private int answerIndex;

    protected AssessmentQuestionEntity() {
    }

    public AssessmentQuestionEntity(int position, String text, String choiceA, String choiceB,
                                    String choiceC, String choiceD, int answerIndex) {
        this.position = position;
        this.text = text;
        this.choiceA = choiceA;
        this.choiceB = choiceB;
        this.choiceC = choiceC;
        this.choiceD = choiceD;
        this.answerIndex = answerIndex;
    }

    void setAssessment(AssessmentEntity assessment) {
        this.assessment = assessment;
    }

    public int getPosition() {
        return position;
    }

    public String getText() {
        return text;
    }

    public String getChoiceA() {
        return choiceA;
    }

    public String getChoiceB() {
        return choiceB;
    }

    public String getChoiceC() {
        return choiceC;
    }

    public String getChoiceD() {
        return choiceD;
    }

    public int getAnswerIndex() {
        return answerIndex;
    }
}