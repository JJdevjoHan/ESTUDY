package com.csit321G3.powertres.recheck.dto;

// body of PUT /api/recheck/reviewRecheck/{requestId}
// status: "Approved", "Rejected", or "Pending" (to reopen). teacherUserId is the logged-in teacher's userId.
public record RecheckReviewRequest(String status, String note, Long teacherUserId) {
}
