package com.csit321G3.powertres.subject.controller;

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

import com.csit321G3.powertres.subject.dto.SubjectCreateRequest;
import com.csit321G3.powertres.subject.dto.SubjectResponse;
import com.csit321G3.powertres.subject.service.SubjectService;

@RestController
@RequestMapping("/api/subject")
public class SubjectController {

    private final SubjectService service;

    public SubjectController(SubjectService service) {
        this.service = service;
    }

    // teacher: my subjects
    @GetMapping("/getTeacherSubjects/{teacherUserId}")
    public List<SubjectResponse> getTeacherSubjects(@PathVariable Long teacherUserId) {
        return service.listForTeacher(teacherUserId);
    }

    // teacher: add a subject
    @PostMapping("/postNewSubject")
    @ResponseStatus(HttpStatus.CREATED)
    public SubjectResponse postNewSubject(@RequestBody SubjectCreateRequest request) {
        return service.create(request);
    }

    // teacher: remove a subject that has no assessments
    @DeleteMapping("/deleteSubject/{subjectId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSubject(@PathVariable Long subjectId, @RequestParam Long teacherUserId) {
        service.delete(subjectId, teacherUserId);
    }
}