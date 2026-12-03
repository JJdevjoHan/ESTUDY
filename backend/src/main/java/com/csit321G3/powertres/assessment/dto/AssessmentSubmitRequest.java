package com.csit321G3.powertres.assessment.dto;

import java.util.List;

// answers hold the chosen choice for each question in order (0 = A to 3 = D, null = skipped)
public record AssessmentSubmitRequest(Long userId, List<Integer> answers) {
}