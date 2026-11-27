package com.csit321G3.powertres.role.user.student.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.csit321G3.powertres.attempt.dto.AttemptResponse;
import com.csit321G3.powertres.attempt.service.AttemptService;
import com.csit321G3.powertres.role.user.student.dto.StudentDashboardResponse;
import com.csit321G3.powertres.role.user.student.dto.StudentResponse;

@ExtendWith(MockitoExtension.class)
class StudentDashboardServiceTest {

    @Mock
    private StudentService students;

    @Mock
    private AttemptService attempts;

    @InjectMocks
    private StudentDashboardService service;

    @Test
    void getByUserIdCombinesStudentAndAssessmentHistory() {
        StudentResponse student = new StudentResponse(7L, 3L, "Alex", "Student", 2, "A");
        AttemptResponse attempt = new AttemptResponse(
                11L, "Mathematics", 8, 10, 80, "Completed", LocalDateTime.now(), Map.of());
        when(students.getByUserId(3L)).thenReturn(student);
        when(attempts.listForStudent(7L)).thenReturn(List.of(attempt));

        StudentDashboardResponse result = service.getByUserId(3L);

        assertEquals(new StudentDashboardResponse(student, List.of(attempt)), result);
        verify(attempts).listForStudent(7L);
    }
}
