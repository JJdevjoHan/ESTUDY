package com.csit321G3.powertres.attempt.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csit321G3.powertres.attempt.entity.AttemptAnswerEntity;

public interface AttemptAnswerRepository extends JpaRepository<AttemptAnswerEntity, Long> {
    List<AttemptAnswerEntity> findByAttemptAttemptIdOrderByPosition(Long attemptId);

    List<AttemptAnswerEntity> findByAssessmentId(Long assessmentId);
}