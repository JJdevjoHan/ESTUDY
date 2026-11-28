package com.csit321G3.powertres.recheck.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.csit321G3.powertres.recheck.entity.RecheckRequestEntity;

@Repository
public interface RecheckRequestRepository extends JpaRepository<RecheckRequestEntity, Long> {

    List<RecheckRequestEntity> findByStudentStudentIdOrderByDateRequestedDesc(Long studentId);

    List<RecheckRequestEntity> findAllByOrderByDateRequestedDesc();

    boolean existsByAttemptAttemptIdAndStatusIn(Long attemptId, Collection<String> statuses);

    void deleteByAttemptAttemptId(Long attemptId);
}
