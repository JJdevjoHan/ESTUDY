package com.csit321G3.powertres.assessment.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.csit321G3.powertres.assessment.dto.AssessmentResultsResponse;
import java.util.LinkedHashMap;
import java.util.TreeMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest;
import com.csit321G3.powertres.assessment.dto.AssessmentCreateRequest.QuestionDto;
import com.csit321G3.powertres.assessment.dto.AssessmentResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentSubmitRequest;
import com.csit321G3.powertres.assessment.dto.AssessmentSubmitResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentSummaryResponse;
import com.csit321G3.powertres.assessment.dto.AssessmentTakeResponse;
import com.csit321G3.powertres.assessment.entity.AssessmentEntity;
import com.csit321G3.powertres.assessment.entity.AssessmentQuestionEntity;
import com.csit321G3.powertres.assessment.repository.AssessmentRepository;
import com.csit321G3.powertres.attempt.entity.AttemptAnswerEntity;
import com.csit321G3.powertres.attempt.entity.AttemptEntity;
import com.csit321G3.powertres.attempt.repository.AttemptAnswerRepository;
import com.csit321G3.powertres.attempt.repository.AttemptRepository;
import com.csit321G3.powertres.attempt.service.ScoreCalculator;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.student.repository.StudentRepository;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;
import com.csit321G3.powertres.role.user.teacher.repository.TeacherRepository;
import com.csit321G3.powertres.subject.entity.SubjectEntity;
import com.csit321G3.powertres.subject.repository.SubjectRepository;

@Service
public class AssessmentService {

    private static final int MAX_TITLE = 255;

    private final AssessmentRepository assessments;
    private final SubjectRepository subjects;
    private final TeacherRepository teachers;
    private final AttemptRepository attempts;
    private final AttemptAnswerRepository attemptAnswers;
    private final StudentRepository students;
    private final UserRepository users;

    public AssessmentService(AssessmentRepository assessments, SubjectRepository subjects,
            TeacherRepository teachers, AttemptRepository attempts,
            AttemptAnswerRepository attemptAnswers,
            StudentRepository students, UserRepository users) {
        this.assessments = assessments;
        this.subjects = subjects;
        this.teachers = teachers;
        this.attempts = attempts;
        this.attemptAnswers = attemptAnswers;
        this.students = students;
        this.users = users;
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

    // student: the questions of one assessment without the right answers
    @Transactional(readOnly = true)
    public AssessmentTakeResponse getForStudent(Long assessmentId) {
        AssessmentEntity a = findAssessment(assessmentId);
        List<AssessmentTakeResponse.TakeQuestion> list = a.getQuestions().stream()
                .map(q -> new AssessmentTakeResponse.TakeQuestion(q.getText(),
                        List.of(q.getChoiceA(), q.getChoiceB(), q.getChoiceC(), q.getChoiceD())))
                .toList();
        return new AssessmentTakeResponse(a.getAssessmentId(), a.getTitle(), a.getSubject().getName(), list);
    }

    // student: check the answers, save the score and save each answer
    @Transactional
    public AssessmentSubmitResponse submit(Long assessmentId, AssessmentSubmitRequest req) {
        if (req == null || req.userId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        UserProfile user = users.findById(req.userId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        StudentEntity student = students.findByUser(user)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can take an assessment"));

        AssessmentEntity a = findAssessment(assessmentId);
        List<AssessmentQuestionEntity> list = a.getQuestions();
        if (list.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This assessment has no questions yet.");
        }

        List<Integer> answers = req.answers() == null ? List.of() : req.answers();
        int correct = 0;
        boolean allAnswered = true;
        List<Integer> chosenList = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            Integer chosen = i < answers.size() ? answers.get(i) : null;
            if (chosen == null || chosen < 0 || chosen > 3) {
                chosen = null;
                allAnswered = false;
            } else if (chosen == list.get(i).getAnswerIndex()) {
                correct++;
            }
            chosenList.add(chosen);
        }

        int total = list.size();
        double score = ScoreCalculator.percent(correct, total);
        String status = allAnswered ? "Completed" : "Incomplete";

        AttemptEntity attempt = attempts.save(
                new AttemptEntity(student, a.getSubject().getName(), correct, total, score, status));

        List<AttemptAnswerEntity> rows = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) {
            AssessmentQuestionEntity q = list.get(i);
            Integer chosen = chosenList.get(i);
                        rows.add(new AttemptAnswerEntity(attempt, a.getAssessmentId(), i, q.getText(),
                    chosen == null ? null : choiceText(q, chosen),
                    choiceText(q, q.getAnswerIndex()),
                    chosen != null && chosen == q.getAnswerIndex()));
        }
        attemptAnswers.saveAll(rows);

        return new AssessmentSubmitResponse(attempt.getAttemptId(), correct, total, score, status);
    }
        // teacher: who took one assessment and the questions missed most
@Transactional(readOnly = true)
public AssessmentResultsResponse results(Long assessmentId, Long teacherUserId) {
    AssessmentEntity a = findAssessment(assessmentId);
    if (teacherUserId == null || !a.getTeacherUserId().equals(teacherUserId)) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This assessment belongs to another teacher");
    }

    List<AttemptAnswerEntity> rows = attemptAnswers.findByAssessmentId(assessmentId);

    // one line for each attempt
    Map<Long, List<AttemptAnswerEntity>> byAttempt = rows.stream().collect(Collectors.groupingBy(
            r -> r.getAttempt().getAttemptId(), LinkedHashMap::new, Collectors.toList()));
    List<AssessmentResultsResponse.Taker> takers = new ArrayList<>();
    for (List<AttemptAnswerEntity> group : byAttempt.values()) {
        AttemptEntity at = group.get(0).getAttempt();
        StudentEntity s = at.getStudent();
        String name = ((s.getFirstName() == null ? "" : s.getFirstName()) + " "
                + (s.getLastName() == null ? "" : s.getLastName())).trim();
        takers.add(new AssessmentResultsResponse.Taker(at.getAttemptId(), name, at.getCorrect(),
                at.getTotal(), at.getScore(), at.getStatus(), at.getDateTaken()));
    }
    takers.sort((x, y) -> y.dateTaken().compareTo(x.dateTaken()));

    // one line for each question that someone got wrong
    Map<Integer, List<AttemptAnswerEntity>> byQuestion = rows.stream().collect(Collectors.groupingBy(
            AttemptAnswerEntity::getPosition, TreeMap::new, Collectors.toList()));
    List<AssessmentResultsResponse.Mistake> mistakes = new ArrayList<>();
    for (Map.Entry<Integer, List<AttemptAnswerEntity>> entry : byQuestion.entrySet()) {
        List<AttemptAnswerEntity> list = entry.getValue();
        List<AttemptAnswerEntity> wrong = list.stream().filter(r -> !r.isCorrect()).toList();
        if (wrong.isEmpty()) {
            continue;
        }
        Map<String, Long> counts = wrong.stream().collect(Collectors.groupingBy(
                r -> r.getChosenAnswer() == null ? "No answer" : r.getChosenAnswer(), Collectors.counting()));
        String commonWrong = counts.entrySet().stream()
                .max(Map.Entry.comparingByValue()).get().getKey();
        mistakes.add(new AssessmentResultsResponse.Mistake(entry.getKey() + 1,
                list.get(0).getQuestionText(), wrong.size(), list.size(),
                (int) Math.round(100.0 * wrong.size() / list.size()),
                list.get(0).getCorrectAnswer(), commonWrong));
    }
    mistakes.sort((x, y) -> Integer.compare(y.wrongCount(), x.wrongCount()));

    return new AssessmentResultsResponse(a.getAssessmentId(), a.getTitle(), a.getSubject().getName(),
            a.getQuestions().size(), takers, mistakes);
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

    private AssessmentEntity findAssessment(Long assessmentId) {
        return assessments.findById(assessmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assessment not found"));
    }

    private String choiceText(AssessmentQuestionEntity q, int index) {
        return switch (index) {
            case 0 -> q.getChoiceA();
            case 1 -> q.getChoiceB();
            case 2 -> q.getChoiceC();
            default -> q.getChoiceD();
        };
    }

    private String teacherName(TeacherEntity t) {
        String first = t.getFirstName() == null ? "" : t.getFirstName().trim();
        String last = t.getLastName() == null ? "" : t.getLastName().trim();
        String full = (first + " " + last).trim();
        return full.isEmpty() ? t.getUser().getUsername() : full;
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