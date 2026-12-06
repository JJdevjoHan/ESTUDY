package com.csit321G3.powertres.recheck.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.attempt.entity.AttemptEntity;
import com.csit321G3.powertres.attempt.repository.AttemptRepository;
import com.csit321G3.powertres.enrollment.repository.EnrollmentRepository;
import com.csit321G3.powertres.recheck.dto.RecheckCreateRequest;
import com.csit321G3.powertres.recheck.dto.RecheckResponse;
import com.csit321G3.powertres.recheck.dto.RecheckReviewRequest;
import com.csit321G3.powertres.recheck.entity.RecheckRequestEntity;
import com.csit321G3.powertres.recheck.repository.RecheckRequestRepository;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.student.repository.StudentRepository;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;
import com.csit321G3.powertres.role.user.teacher.repository.TeacherRepository;

@Service
public class RecheckService {

    private static final int MAX_REASON = 1000;
    private static final int MAX_QUESTIONS = 255;

    private final RecheckRequestRepository rechecks;
    private final AttemptRepository attempts;
    private final StudentRepository students;
    private final TeacherRepository teachers;
    private final UserRepository users;
    private final EnrollmentRepository enrollments;

    public RecheckService(RecheckRequestRepository rechecks, AttemptRepository attempts,
                          StudentRepository students, TeacherRepository teachers, UserRepository users,
                          EnrollmentRepository enrollments) {
        this.rechecks = rechecks;
        this.attempts = attempts;
        this.students = students;
        this.teachers = teachers;
        this.users = users;
        this.enrollments = enrollments;
    }

    // student sends a request for one of their attempts
    @Transactional
    public RecheckResponse create(RecheckCreateRequest req) {
        if (req.studentId() == null || req.attemptId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "studentId and attemptId are required");
        }
        String reason = clean(req.reason());
        if (reason == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please tell your teacher why you want a recheck");
        }
        if (reason.length() > MAX_REASON) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "The reason is too long (max " + MAX_REASON + " characters)");
        }
        String questions = clean(req.questions());
        if (questions != null && questions.length() > MAX_QUESTIONS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "The question list is too long (max " + MAX_QUESTIONS + " characters)");
        }

        StudentEntity student = students.findById(req.studentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        AttemptEntity attempt = attempts.findById(req.attemptId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));

        if (!attempt.getStudent().getStudentId().equals(student.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This attempt belongs to another student");
        }
        if (rechecks.existsByAttemptAttemptIdAndStatusIn(attempt.getAttemptId(),
                List.of(RecheckRequestEntity.PENDING, RecheckRequestEntity.APPROVED))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This assessment already has a pending or approved recheck request");
        }

        RecheckRequestEntity saved = rechecks.save(new RecheckRequestEntity(student, attempt, reason, questions));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<RecheckResponse> listForStudent(Long studentId) {
        return rechecks.findByStudentStudentIdOrderByDateRequestedDesc(studentId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<RecheckResponse> listAll() {
        return rechecks.findAllByOrderByDateRequestedDesc().stream().map(this::toResponse).toList();
    }

    // requests of the students enrolled under this teacher (same subject), plus ones this teacher already reviewed
    @Transactional(readOnly = true)
    public List<RecheckResponse> listForTeacher(Long teacherUserId) {
        TeacherEntity teacher = findTeacher(teacherUserId);
        if (teacher == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teacherUserId is required");
        }

        Set<String> enrolled = new HashSet<>();
        enrollments.findByTeacher(teacher)
                .forEach(e -> enrolled.add(e.getStudent().getStudentId() + "|" + e.getSubject().toLowerCase()));

        return rechecks.findAllByOrderByDateRequestedDesc().stream()
                .filter(r -> reviewedBy(r, teacher)
                        || enrolled.contains(r.getStudent().getStudentId() + "|"
                                + r.getAttempt().getSubject().toLowerCase()))
                .map(this::toResponse)
                .toList();
    }

    private boolean reviewedBy(RecheckRequestEntity r, TeacherEntity teacher) {
        return r.getTeacher() != null && r.getTeacher().getTeacherId().equals(teacher.getTeacherId());
    }

    // teacher approves, rejects, or reopens a request
    @Transactional
    public RecheckResponse review(Long requestId, RecheckReviewRequest req) {
        RecheckRequestEntity request = rechecks.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Recheck request not found"));

        String status = normalizeStatus(req.status());

        if (RecheckRequestEntity.PENDING.equals(status)) {
            request.setTeacher(null);
            request.setTeacherNote(null);
            request.setDateResolved(null);
        } else {
            String note = clean(req.note());
            if (note != null && note.length() > MAX_REASON) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "The note is too long (max " + MAX_REASON + " characters)");
            }
            request.setTeacher(findTeacher(req.teacherUserId()));
            request.setTeacherNote(note);
            request.setDateResolved(LocalDateTime.now());
        }
        request.setStatus(status);
        return toResponse(request);
    }

    private TeacherEntity findTeacher(Long userId) {
        if (userId == null) {
            return null;
        }
        UserProfile user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return teachers.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can review requests"));
    }

    private String normalizeStatus(String status) {
        if (status != null) {
            switch (status.trim().toLowerCase()) {
                case "pending": return RecheckRequestEntity.PENDING;
                case "approved": return RecheckRequestEntity.APPROVED;
                case "rejected": return RecheckRequestEntity.REJECTED;
                default: break;
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be Pending, Approved or Rejected");
    }

    private String clean(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private RecheckResponse toResponse(RecheckRequestEntity r) {
        StudentEntity s = r.getStudent();
        AttemptEntity a = r.getAttempt();
        TeacherEntity t = r.getTeacher();
        String teacherName = t == null ? null : ((t.getFirstName() == null ? "" : t.getFirstName()) + " "
                + (t.getLastName() == null ? "" : t.getLastName())).trim();
        return new RecheckResponse(
                r.getRequestId(),
                s.getStudentId(),
                (s.getFirstName() + " " + s.getLastName()).trim(),
                a.getAttemptId(),
                a.getSubject(),
                a.getCorrect(),
                a.getTotal(),
                a.getScore(),
                r.getQuestions(),
                r.getReason(),
                r.getStatus(),
                r.getTeacherNote(),
                teacherName,
                r.getDateRequested(),
                r.getDateResolved());
    }
}