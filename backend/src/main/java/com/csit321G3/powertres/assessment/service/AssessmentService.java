package com.csit321G3.powertres.assessment.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest;
import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest.QuestionDto;
import com.csit321G3.powertres.assessment.dto.AssessmentResponse;
import com.csit321G3.powertres.assessment.entity.AssessmentEntity;
import com.csit321G3.powertres.assessment.entity.AssessmentQuestionEntity;
import com.csit321G3.powertres.assessment.repository.AssessmentRepository;
import com.csit321G3.powertres.subject.entity.SubjectEntity;
import com.csit321G3.powertres.subject.repository.SubjectRepository;

import com.csit321G3.powertres.assessment.dto.AssessmentSummaryResponse;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;
import com.csit321G3.powertres.role.user.teacher.repository.TeacherRepository;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AssessmentService {

    private static final int MAX_TITLE = 255;

private final AssessmentRepository assessments;
private final SubjectRepository subjects;
private final TeacherRepository teachers;

public AssessmentService(AssessmentRepository assessments, SubjectRepository subjects,
        TeacherRepository teachers) {
    this.assessments = assessments;
    this.subjects = subjects;
    this.teachers = teachers;
}

    @Transactional(readOnly = true)
    public List<AssessmentResponse> listForTeacher(Long teacherUserId) {
        if (teacherUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teacherUserId is required");
        }
        return assessments.findByTeacherUserIdOrderByCreatedAtDesc(teacherUserId).stream()
                .map(this::toResponse).toList();
    }
    // student: every assessment from every teacher, newest first
@Transactional(readOnly = true)
public List<AssessmentSummaryResponse> listForStudents() {
    Map<Long, String> teacherNames = teachers.findAll().stream()
            .collect(Collectors.toMap(
                    t -> t.getUser().getUserID(),
                    this::teacherName,
                    (first, second) -> first));

    return assessments.findAllByOrderByCreatedAtDesc().stream()
            .map(a -> new AssessmentSummaryResponse(
                    a.getAssessmentId(),
                    a.getTitle(),
                    a.getSubject().getName(),
                    a.getTeacherUserId(),
                    teacherNames.getOrDefault(a.getTeacherUserId(), "Teacher"),
                    a.getQuestions().size(),
                    a.getCreatedAt()))
            .toList();
}

private String teacherName(TeacherEntity t) {
    String first = t.getFirstName() == null ? "" : t.getFirstName().trim();
    String last = t.getLastName() == null ? "" : t.getLastName().trim();
    String full = (first + " " + last).trim();
    return full.isEmpty() ? t.getUser().getUsername() : full;
}
    @Transactional
    public AssessmentResponse create(AssessmentCreateRequest req) {
        if (req == null || req.teacherUserId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "teacherUserId is required");
        }

        String title = req.title() == null ? "" : req.title().trim();
        if (title.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a title for the assessment.");
        }
        if (title.length() > MAX_TITLE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The title is too long.");
        }
        if (req.subjectId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a subject.");
        }
        if (req.questions() == null || req.questions().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add at least one question.");
        }

        SubjectEntity subject = subjects.findById(req.subjectId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subject not found"));
        if (!subject.getTeacherUserId().equals(req.teacherUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This subject belongs to another teacher");
        }

        AssessmentEntity assessment = new AssessmentEntity(req.teacherUserId(), subject, title);
        int position = 0;
        for (QuestionDto q : req.questions()) {
            assessment.addQuestion(toQuestion(position, q));
            position++;
        }
        return toResponse(assessments.save(assessment));
    }

    @Transactional
    public void delete(Long assessmentId, Long teacherUserId) {
        AssessmentEntity assessment = assessments.findById(assessmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not found"));
        if (!assessment.getTeacherUserId().equals(teacherUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This assessment belongs to another teacher");
        }
        assessments.delete(assessment);
    }

    private AssessmentQuestionEntity toQuestion(int position, QuestionDto q) {
        String text = q == null || q.text() == null ? "" : q.text().trim();
        if (text.isEmpty() || text.length() > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question " + (position + 1) + " needs a question text.");
        }
        List<String> choices = q.choices();
        if (choices == null || choices.size() != 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question " + (position + 1) + " needs four choices.");
        }
        List<String> clean = choices.stream().map(c -> c == null ? "" : c.trim()).toList();
        if (clean.stream().anyMatch(c -> c.isEmpty() || c.length() > 500)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fill in all four choices of question " + (position + 1) + ".");
        }
        if (q.answer() < 0 || q.answer() > 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question " + (position + 1) + " needs a right answer.");
        }
        return new AssessmentQuestionEntity(position, text, clean.get(0), clean.get(1), clean.get(2), clean.get(3), q.answer());
    }

    private AssessmentResponse toResponse(AssessmentEntity a) {
        List<QuestionDto> questions = a.getQuestions().stream()
                .map(q -> new QuestionDto(q.getText(),
                        List.of(q.getChoiceA(), q.getChoiceB(), q.getChoiceC(), q.getChoiceD()),
                        q.getAnswerIndex()))
                .toList();
        return new AssessmentResponse(a.getAssessmentId(), a.getTitle(), a.getSubject().getSubjectId(),
                a.getSubject().getName(), a.getCreatedAt(), questions);
    }
}