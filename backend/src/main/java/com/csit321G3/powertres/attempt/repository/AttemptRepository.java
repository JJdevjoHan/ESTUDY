package com.csit321G3.powertres.attempt.repository;

import java.util.List;

import org.springframework.data.jpa.repository.Query;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csit321G3.powertres.attempt.entity.AttemptEntity;

public interface AttemptRepository extends JpaRepository<AttemptEntity, Long> {
    List<AttemptEntity> findByStudentStudentIdOrderByDateTakenDesc(Long studentId);
    boolean existsByStudentStudentId(Long studentId);

    // admin dashboard
    List<AttemptEntity> findTop8ByOrderByDateTakenDesc();

    @Query("select avg(a.score) from AttemptEntity a")
    Double findAverageScore();

    // rows of [subject, average score, number of attempts]
    @Query("select a.subject, avg(a.score), count(a) from AttemptEntity a group by a.subject order by a.subject")
    List<Object[]> findSubjectAverages();
}
