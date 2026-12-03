package com.csit321G3.powertres.attempt.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.attempt.dto.AttemptReviewResponse;
import com.csit321G3.powertres.attempt.dto.AttemptReviewResponse.WrongAnswer;
import com.csit321G3.powertres.attempt.entity.AttemptAnswerEntity;
import com.csit321G3.powertres.attempt.entity.AttemptDetailEntity;
import com.csit321G3.powertres.attempt.entity.AttemptEntity;
import com.csit321G3.powertres.attempt.repository.AttemptAnswerRepository;
import com.csit321G3.powertres.attempt.repository.AttemptDetailRepository;
import com.csit321G3.powertres.attempt.repository.AttemptRepository;
import com.csit321G3.powertres.question.entity.QuestionEntity;
import com.csit321G3.powertres.question.repository.QuestionRepository;

@Service
public class AttemptReviewService {

    private final AttemptRepository attempts;
    private final AttemptAnswerRepository answers;
    private final AttemptDetailRepository details;
    private final QuestionRepository questions;

    public AttemptReviewService(AttemptRepository attempts, AttemptAnswerRepository answers,
                                AttemptDetailRepository details, QuestionRepository questions) {
        this.attempts = attempts;
        this.answers = answers;
        this.details = details;
        this.questions = questions;
    }

    @Transactional(readOnly = true)
    public AttemptReviewResponse wrongAnswers(Long attemptId) {
        AttemptEntity attempt = attempts.findById(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));

        List<WrongAnswer> wrong = new ArrayList<>();
        boolean available = true;

        List<AttemptAnswerEntity> saved = answers.findByAttemptAttemptIdOrderByPosition(attemptId);
        if (!saved.isEmpty()) {
            // teacher assessment: we saved what the student answered
            for (AttemptAnswerEntity a : saved) {
                if (!a.isCorrect()) {
                    wrong.add(new WrongAnswer(a.getPosition() + 1, a.getQuestionText(),
                            a.getChosenAnswer(), a.getCorrectAnswer()));
                }
            }
        } else {
            // test hub attempt: only right or wrong was saved
            List<AttemptDetailEntity> rows = details.findByAttemptAttemptId(attemptId);
            available = !rows.isEmpty();
            int number = 0;
            for (AttemptDetailEntity d : rows) {
                number++;
                if (d.isCorrect() || d.getQuestionId() == null) {
                    continue;
                }
                QuestionEntity q = questions.findById(d.getQuestionId()).orElse(null);
                if (q != null) {
                    wrong.add(new WrongAnswer(number, q.getText(), null, optionText(q, q.getCorrectOption())));
                }
            }
        }

        return new AttemptReviewResponse(attempt.getAttemptId(), attempt.getSubject(), attempt.getCorrect(),
                attempt.getTotal(), attempt.getScore(), available, wrong);
    }

    private String optionText(QuestionEntity q, String letter) {
        if (letter == null) {
            return null;
        }
        return switch (letter.trim().toUpperCase()) {
            case "A" -> q.getOptionA();
            case "B" -> q.getOptionB();
            case "C" -> q.getOptionC();
            case "D" -> q.getOptionD();
            default -> letter;
        };
    }
}