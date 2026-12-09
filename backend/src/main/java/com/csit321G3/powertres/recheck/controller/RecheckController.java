package com.csit321G3.powertres.recheck.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.recheck.dto.RecheckCreateRequest;
import com.csit321G3.powertres.recheck.dto.RecheckResponse;
import com.csit321G3.powertres.recheck.dto.RecheckReviewRequest;
import com.csit321G3.powertres.recheck.service.RecheckService;

@RestController
@RequestMapping("/api/recheck")
public class RecheckController {

    private final RecheckService service;

    public RecheckController(RecheckService service) {
        this.service = service;
    }

    // student: send a request
    @PostMapping("/postNewRecheck")
    @ResponseStatus(HttpStatus.CREATED)
    public RecheckResponse postNewRecheck(@RequestBody RecheckCreateRequest request) {
        return service.create(request);
    }

    // student: my requests
    @GetMapping("/getStudentRechecks/{studentId}")
    public List<RecheckResponse> getStudentRechecks(@PathVariable Long studentId) {
        return service.listForStudent(studentId);
    }

    // teacher: every request, newest first
    @GetMapping("/getAllRechecks")
    public List<RecheckResponse> getAllRechecks() {
        return service.listAll();
    }

    // teacher: only the requests of their own students
    @GetMapping("/getTeacherRechecks/{teacherUserId}")
    public List<RecheckResponse> getTeacherRechecks(@PathVariable Long teacherUserId) {
        return service.listForTeacher(teacherUserId);
    }

    // teacher: approve / reject / reopen
    @PutMapping("/reviewRecheck/{requestId}")
    public RecheckResponse reviewRecheck(@PathVariable Long requestId, @RequestBody RecheckReviewRequest request) {
        return service.review(requestId, request);
    }
}