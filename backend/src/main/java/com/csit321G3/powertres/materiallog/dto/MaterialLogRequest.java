package com.csit321G3.powertres.materiallog.dto;

// body of POST /api/materiallog/markReviewed
public record MaterialLogRequest(Long userId, Long materialId) {
}
