package com.csit321G3.powertres.recheck.dto;

import java.time.LocalDateTime;

public record RecheckResponse(
        Long requestId,
        Long studentId,
        String studentName,
        Long attemptId,
        String subject,
        int correct,
        int total,
        double score,
        String questions,
        String reason,
        String status,
        String teacherNote,
        String teacherName,
        LocalDateTime dateRequested,
        LocalDateTime dateResolved) {
}
