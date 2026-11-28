package com.csit321G3.powertres.role.user.student.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.csit321G3.powertres.attempt.service.AttemptService;
import com.csit321G3.powertres.role.user.student.dto.StudentDashboardResponse;
import com.csit321G3.powertres.role.user.student.dto.StudentResponse;

@Service
public class StudentDashboardService {

    private final StudentService students;
    private final AttemptService attempts;

    public StudentDashboardService(StudentService students, AttemptService attempts) {
        this.students = students;
        this.attempts = attempts;
    }

    @Transactional(readOnly = true)
    public StudentDashboardResponse getByUserId(Long userId) {
        StudentResponse student = students.getByUserId(userId);
        return new StudentDashboardResponse(
                student,
                attempts.listForStudent(student.studentId()));
    }
}
