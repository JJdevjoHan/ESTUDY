package com.csit321G3.powertres.role.user.student.dto;

import java.util.List;

import com.csit321G3.powertres.attempt.dto.AttemptResponse;

public record StudentDashboardResponse(
        StudentResponse student,
        List<AttemptResponse> attempts) {
}
