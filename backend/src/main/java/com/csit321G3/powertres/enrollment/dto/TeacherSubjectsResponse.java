package com.csit321G3.powertres.enrollment.dto;

import java.util.List;

public record TeacherSubjectsResponse(Long userId, List<String> subjects) {
}