package com.csit321G3.powertres.recheck.dto;

// body of POST /api/recheck/postNewRecheck
public record RecheckCreateRequest(Long studentId, Long attemptId, String reason, String questions) {
}
