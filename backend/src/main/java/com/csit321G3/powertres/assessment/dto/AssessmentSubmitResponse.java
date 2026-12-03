package com.csit321G3.powertres.assessment.dto;

public record AssessmentSubmitResponse(Long attemptId, int correct, int total, double score, String status) {
}