package com.csit321G3.powertres.attempt.dto;

import java.util.List;

// score and the wrong questions of one attempt, for the teacher
public record AttemptReviewResponse(
        Long attemptId,
        String subject,
        int correct,
        int total,
        double score,
        boolean available,
        List<WrongAnswer> wrong) {

    // chosen is null when the student skipped it or when it was not saved
    public record WrongAnswer(int number, String question, String chosen, String correct) {
    }
}