package com.csit321G3.powertres.enrollment.dto;

public record EnrollmentResponse(
        Long enrollmentId,
        Long studentUserId,
        String studentName,
        Long teacherUserId,
        String teacherName,
        String subject) {
}