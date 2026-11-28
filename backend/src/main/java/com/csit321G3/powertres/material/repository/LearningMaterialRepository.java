package com.csit321G3.powertres.material.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csit321G3.powertres.material.entity.LearningMaterialEntity;

public interface LearningMaterialRepository extends JpaRepository<LearningMaterialEntity, Long> {

    List<LearningMaterialEntity> findByTopicIn(List<String> topics);
}