package com.csit321G3.powertres.subject.dto;

// body of POST /api/subject/postNewSubject.
public record SubjectCreateRequest(Long teacherUserId, String name) {
}