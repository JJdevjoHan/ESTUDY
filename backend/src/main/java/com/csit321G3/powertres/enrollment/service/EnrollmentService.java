package com.csit321G3.powertres.enrollment.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.assessment.repository.AssessmentRepository;
import com.csit321G3.powertres.enrollment.dto.EnrollmentRequest;
import com.csit321G3.powertres.enrollment.dto.EnrollmentResponse;
import com.csit321G3.powertres.enrollment.dto.TeacherSubjectsResponse;
import com.csit321G3.powertres.enrollment.entity.EnrollmentEntity;
import com.csit321G3.powertres.enrollment.repository.EnrollmentRepository;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.student.repository.StudentRepository;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;
import com.csit321G3.powertres.role.user.teacher.repository.TeacherRepository;
import com.csit321G3.powertres.subject.entity.SubjectEntity;
import com.csit321G3.powertres.subject.repository.SubjectRepository;

@Service
public class EnrollmentService {

    private final UserRepository users;
    private final StudentRepository students;
    private final TeacherRepository teachers;
    private final SubjectRepository subjects;
    private final AssessmentRepository assessments;
    private final EnrollmentRepository enrollments;

    public EnrollmentService(UserRepository users, StudentRepository students, TeacherRepository teachers,
            SubjectRepository subjects, AssessmentRepository assessments, EnrollmentRepository enrollments) {
        this.users = users;
        this.students = students;
        this.teachers = teachers;
        this.subjects = subjects;
        this.assessments = assessments;
        this.enrollments = enrollments;
    }

    // every teacher with the subjects they handle (the same list the teacher sees)
    @Transactional(readOnly = true)
    public List<TeacherSubjectsResponse> getTeacherSubjects() {
        Map<Long, List<String>> byTeacher = new HashMap<>();
        subjects.findAll().forEach(s -> byTeacher
                .computeIfAbsent(s.getTeacherUserId(), key -> new ArrayList<>())
                .add(s.getName()));

        return teachers.findAll().stream()
                .map(t -> new TeacherSubjectsResponse(
                        t.getUser().getUserID(),
                        sorted(byTeacher.getOrDefault(t.getUser().getUserID(), List.of()))))
                .toList();
    }

    // replaces the teacher's subject list with the one sent by the admin page
    @Transactional
    public TeacherSubjectsResponse putTeacherSubjects(Long userId, List<String> requested) {
        findTeacherByUser(userId);

        Map<String, String> wanted = new LinkedHashMap<>();
        if (requested != null) {
            for (String s : requested) {
                if (s == null) {
                    continue;
                }
                String name = s.trim().replaceAll("\\s+", " ");
                if (!name.isEmpty()) {
                    wanted.putIfAbsent(name.toLowerCase(), name);
                }
            }
        }

        List<String> result = new ArrayList<>();
        for (SubjectEntity current : subjects.findByTeacherUserIdOrderByNameAsc(userId)) {
            if (wanted.remove(current.getName().toLowerCase()) != null) {
                result.add(current.getName());
            } else {
                if (assessments.existsBySubjectSubjectId(current.getSubjectId())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT,
                            "Delete the assessments of " + current.getName() + " first.");
                }
                subjects.delete(current);
            }
        }
        for (String name : wanted.values()) {
            subjects.save(new SubjectEntity(userId, name));
            result.add(name);
        }

        return new TeacherSubjectsResponse(userId, sorted(result));
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEnrollments() {
        return enrollments.findAllByOrderByEnrollmentIdDesc().stream().map(this::toResponse).toList();
    }

    @Transactional
    public EnrollmentResponse createEnrollment(EnrollmentRequest request) {
        if (request.studentUserId() == null || request.teacherUserId() == null
                || request.subject() == null || request.subject().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "studentUserId, teacherUserId and subject are required");
        }
        String subject = request.subject().trim();

        StudentEntity student = findStudentByUser(request.studentUserId());
        TeacherEntity teacher = findTeacherByUser(request.teacherUserId());

        if (!subjects.existsByTeacherUserIdAndNameIgnoreCase(request.teacherUserId(), subject)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    fullName(teacher.getFirstName(), teacher.getLastName()) + " does not handle " + subject);
        }

        enrollments.findByStudentAndSubject(student, subject).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    fullName(student.getFirstName(), student.getLastName()) + " is already enrolled in " + subject
                            + " under " + fullName(existing.getTeacher().getFirstName(),
                                    existing.getTeacher().getLastName())
                            + ". Remove that enrollment first.");
        });

        return toResponse(enrollments.save(new EnrollmentEntity(student, teacher, subject)));
    }

    @Transactional
    public void deleteEnrollment(Long enrollmentId) {
        if (!enrollments.existsById(enrollmentId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found");
        }
        enrollments.deleteById(enrollmentId);
    }

    private StudentEntity findStudentByUser(Long userId) {
        UserProfile user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return students.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "That user is not a student"));
    }

    private TeacherEntity findTeacherByUser(Long userId) {
        UserProfile user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return teachers.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "That user is not a teacher"));
    }

    private EnrollmentResponse toResponse(EnrollmentEntity e) {
        StudentEntity s = e.getStudent();
        TeacherEntity t = e.getTeacher();
        return new EnrollmentResponse(
                e.getEnrollmentId(),
                s.getUser().getUserID(),
                fullName(s.getFirstName(), s.getLastName()),
                t.getUser().getUserID(),
                fullName(t.getFirstName(), t.getLastName()),
                e.getSubject());
    }

    private List<String> sorted(List<String> values) {
        List<String> copy = new ArrayList<>(values);
        copy.sort(String::compareToIgnoreCase);
        return copy;
    }

    private String fullName(String first, String last) {
        return ((first == null ? "" : first) + " " + (last == null ? "" : last)).trim();
    }
}