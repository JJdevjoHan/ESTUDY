package com.csit321G3.powertres.role.user.administrator.dto;

import java.time.LocalDateTime;
import java.util.List;

// what the admin dashboard page needs, in one request
public record AdminDashboardResponse(
        Totals totals,
        List<SubjectScore> subjectPerformance,
        List<RecentAttempt> recentAttempts) {

    public record Totals(
            long students,
            long teachers,
            long admins,
            long attempts,
            long questions,
            long materials,
            double averageScore) {
    }

    public record SubjectScore(String subject, double averageScore, long attempts) {
    }

    public record RecentAttempt(
            Long attemptId,
            String studentName,
            String subject,
            int correct,
            int total,
            double score,
            String status,
            LocalDateTime dateTaken) {
    }
}
