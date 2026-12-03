package com.csit321G3.powertres.assessment.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest.QuestionDto;

public record AssessmentResponse(
        Long assessmentId,
        String title,
        Long subjectId,
        String subjectName,
        LocalDateTime createdAt,
        List<QuestionDto> questions) {
}