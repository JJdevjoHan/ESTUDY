package com.csit321G3.powertres.assessment.dto;

import java.util.List;

// what the student gets to answer (no right answers)
public record AssessmentTakeResponse(
        Long assessmentId,
        String title,
        String subjectName,
        List<TakeQuestion> questions) {

    public record TakeQuestion(String text, List<String> choices) {
    }
}