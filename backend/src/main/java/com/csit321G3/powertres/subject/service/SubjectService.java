package com.csit321G3.powertres.subject.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.assessment.repository.AssessmentRepository;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.subject.dto.SubjectCreateRequest;
import com.csit321G3.powertres.subject.dto.SubjectResponse;
import com.csit321G3.powertres.subject.entity.SubjectEntity;
import com.csit321G3.powertres.subject.repository.SubjectRepository;

@Service
public class SubjectService {

    private static final int MAX_NAME = 100;

    private final SubjectRepository subjects;
    private final AssessmentRepository assessments;
    private final UserRepository users;

    public SubjectService(SubjectRepository subjects, AssessmentRepository assessments, UserRepository users) {
        this.subjects = subjects;
        this.assessments = assessments;
        this.users = users;
    }

    // the subjects of one teacher, A to Z
    @Transactional(readOnly = true)
    public List<SubjectResponse> listForTeacher(Long teacherUserId) {
        requireTeacher(teacherUserId);
        return subjects.findByTeacherUserIdOrderByNameAsc(teacherUserId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public SubjectResponse create(SubjectCreateRequest req) {
        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body is required");
        }
        requireTeacher(req.teacherUserId());

        // trim and turn many spaces into one, so "Math  1" and "Math 1" are the same subject
        String name = req.name() == null ? "" : req.name().trim().replaceAll("\\s+", " ");
        if (name.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a subject name.");
        }
        if (name.length() > MAX_NAME) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Subject name must be " + MAX_NAME + " characters or less.");
        }
        if (subjects.existsByTeacherUserIdAndNameIgnoreCase(req.teacherUserId(), name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, name + " already exists.");
        }

        return toResponse(subjects.save(new SubjectEntity(req.teacherUserId(), name)));
    }

    @Transactional
    public void delete(Long subjectId, Long teacherUserId) {
        requireTeacher(teacherUserId);
        SubjectEntity subject = subjects.findById(subjectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subject not found"));
        if (!subject.getTeacherUserId().equals(teacherUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This subject belongs to another teacher");
        }
        if (assessments.existsBySubjectSubjectId(subjectId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Delete the assessments of " + subject.getName() + " first.");
        }
        subjects.delete(subject);
    }

    private void requireTeacher(Long userId) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teacherUserId is required");
        }
        UserProfile user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        boolean isTeacher = user.getRole() != null && "TEACHER".equalsIgnoreCase(user.getRole().getRoleName());
        if (!isTeacher) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can manage subjects");
        }
    }

    private SubjectResponse toResponse(SubjectEntity subject) {
        return new SubjectResponse(subject.getSubjectId(), subject.getName());
    }
}