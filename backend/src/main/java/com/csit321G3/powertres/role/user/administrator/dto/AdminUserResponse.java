package com.csit321G3.powertres.role.user.administrator.dto;

import java.time.LocalDateTime;

// one row in the admin "Users" table (students, teachers and admins together)
public record AdminUserResponse(
        Long userId,
        String role,
        String schoolId,
        String fullName,
        String email,
        String detail,
        LocalDateTime createdAt) {
}
