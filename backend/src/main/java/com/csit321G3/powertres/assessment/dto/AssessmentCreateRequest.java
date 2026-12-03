package com.csit321G3.powertres.assessment.dto;

import java.util.List;

// body of POST /api/assessment/postNewAssessment
public record AssessmentCreateRequest(Long teacherUserId, String title, Long subjectId, List<QuestionDto> questions) {

    // choices must hold 4 texts (A to D). answer is the index of the right one, 0 to 3.
    public record QuestionDto(String text, List<String> choices, int answer) {
    }
}