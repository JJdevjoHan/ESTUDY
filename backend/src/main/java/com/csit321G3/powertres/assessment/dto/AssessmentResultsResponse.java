package com.csit321G3.powertres.assessment.dto;

import java.time.LocalDateTime;
import java.util.List;

// for the teacher: who took one assessment and which questions were missed most
public record AssessmentResultsResponse(
        Long assessmentId,
        String title,
        String subjectName,
        int questionCount,
        List<Taker> takers,
        List<Mistake> mistakes) {

    public record Taker(Long attemptId, String studentName, int correct, int total,
                        double score, String status, LocalDateTime dateTaken) {
    }

    public record Mistake(int number, String question, int wrongCount, int attempts, int wrongPercent,
                          String correctAnswer, String commonWrongAnswer) {
    }
}