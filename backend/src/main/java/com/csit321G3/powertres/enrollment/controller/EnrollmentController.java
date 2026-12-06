package com.csit321G3.powertres.enrollment.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.enrollment.dto.EnrollmentRequest;
import com.csit321G3.powertres.enrollment.dto.EnrollmentResponse;
import com.csit321G3.powertres.enrollment.dto.TeacherSubjectsRequest;
import com.csit321G3.powertres.enrollment.dto.TeacherSubjectsResponse;
import com.csit321G3.powertres.enrollment.service.EnrollmentService;

// Admin-only screens: which subjects a teacher handles, and which student is enrolled under which teacher.
@RestController
@RequestMapping("/api/admin")
public class EnrollmentController {

    private final EnrollmentService service;

    public EnrollmentController(EnrollmentService service) {
        this.service = service;
    }

    @GetMapping("/getTeacherSubjects")
    public List<TeacherSubjectsResponse> getTeacherSubjects() {
        return service.getTeacherSubjects();
    }

    @PutMapping("/putTeacherSubjects/{userId}")
    public TeacherSubjectsResponse putTeacherSubjects(@PathVariable Long userId,
            @RequestBody TeacherSubjectsRequest request) {
        return service.putTeacherSubjects(userId, request.subjects());
    }

    @GetMapping("/getEnrollments")
    public List<EnrollmentResponse> getEnrollments() {
        return service.getEnrollments();
    }

    @PostMapping("/postEnrollment")
    @ResponseStatus(HttpStatus.CREATED)
    public EnrollmentResponse postEnrollment(@RequestBody EnrollmentRequest request) {
        return service.createEnrollment(request);
    }

    @DeleteMapping("/deleteEnrollment/{enrollmentId}")
    public Map<String, String> deleteEnrollment(@PathVariable Long enrollmentId) {
        service.deleteEnrollment(enrollmentId);
        return Map.of("message", "Enrollment " + enrollmentId + " removed");
    }
}