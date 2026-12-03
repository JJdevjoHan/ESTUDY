package com.csit321G3.powertres.assessment.dto;

import java.time.LocalDateTime;

// what a student sees about an assessment (no questions, no answers)
public record AssessmentSummaryResponse(
        Long assessmentId,
        String title,
        String subjectName,
        Long teacherUserId,
        String teacherName,
        int questionCount,
        LocalDateTime createdAt) {
}