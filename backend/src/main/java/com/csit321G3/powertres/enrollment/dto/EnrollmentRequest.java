package com.csit321G3.powertres.enrollment.dto;

// The admin page works with user IDs (the ID in the users list), not student/teacher IDs.
public record EnrollmentRequest(Long studentUserId, Long teacherUserId, String subject) {
}