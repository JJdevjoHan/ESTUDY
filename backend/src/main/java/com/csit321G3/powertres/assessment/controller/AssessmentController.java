package com.csit321G3.powertres.assessment.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest;
import com.csit321G3.powertres.assessment.dto.AssessmentResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentSummaryResponse;
import com.csit321G3.powertres.assessment.service.AssessmentService;

import com.csit321G3.powertres.assessment.dto.AssessmentSubmitRequest;
import com.csit321G3.powertres.assessment.dto.AssessmentSubmitResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentTakeResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentResultsResponse;

@RestController
@RequestMapping("/api/assessment")
public class AssessmentController {

    private final AssessmentService service;

    public AssessmentController(AssessmentService service) {
        this.service = service;
    }
    // teacher: who took one assessment and the most missed questions
    @GetMapping("/getAssessmentResults/{assessmentId}")
    public AssessmentResultsResponse getAssessmentResults(@PathVariable Long assessmentId,
            @RequestParam Long teacherUserId) {
        return service.results(assessmentId, teacherUserId);
    }
    // teacher: my assessments, newest first
    @GetMapping("/getTeacherAssessments/{teacherUserId}")
    public List<AssessmentResponse> getTeacherAssessments(@PathVariable Long teacherUserId) {
        return service.listForTeacher(teacherUserId);
    }

    // student: all assessments made by all teachers, newest first
    @GetMapping("/getAllAssessments")
    public List<AssessmentSummaryResponse> getAllAssessments() {
        return service.listForStudents();
    }

    // student: open one assessment to answer it
@GetMapping("/getAssessmentToTake/{assessmentId}")
public AssessmentTakeResponse getAssessmentToTake(@PathVariable Long assessmentId) {
    return service.getForStudent(assessmentId);
}

// student: send the answers and get the score
@PostMapping("/submitAssessment/{assessmentId}")
@ResponseStatus(HttpStatus.CREATED)
public AssessmentSubmitResponse submitAssessment(@PathVariable Long assessmentId,
        @RequestBody AssessmentSubmitRequest request) {
    return service.submit(assessmentId, request);
}

    // teacher: save a new assessment
    @PostMapping("/postNewAssessment")
    @ResponseStatus(HttpStatus.CREATED)
    public AssessmentResponse postNewAssessment(@RequestBody AssessmentCreateRequest request) {
        return service.create(request);
    }

    // teacher: delete one of my assessments
    @DeleteMapping("/deleteAssessment/{assessmentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAssessment(@PathVariable Long assessmentId, @RequestParam Long teacherUserId) {
        service.delete(assessmentId, teacherUserId);
    }
}