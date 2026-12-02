package com.csit321G3.powertres.materiallog.dto;

import java.time.LocalDateTime;

public record MaterialLogResponse(
        Long logId,
        Long materialId,
        String subject,
        String topic,
        String title,
        String contentType,
        LocalDateTime accessDate) {
}
