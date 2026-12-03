package com.csit321G3.powertres.attempt.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.attempt.dto.AttemptReviewResponse;
import com.csit321G3.powertres.attempt.service.AttemptReviewService;

@RestController
@RequestMapping("/api/attempt")
public class AttemptReviewController {

    private final AttemptReviewService service;

    public AttemptReviewController(AttemptReviewService service) {
        this.service = service;
    }

    // teacher: score and the questions marked wrong in one attempt
    @GetMapping("/getWrongAnswers/{attemptId}")
    public AttemptReviewResponse getWrongAnswers(@PathVariable Long attemptId) {
        return service.wrongAnswers(attemptId);
    }
}