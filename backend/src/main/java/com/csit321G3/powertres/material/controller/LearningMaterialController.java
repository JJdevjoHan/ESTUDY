package com.csit321G3.powertres.material.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.material.entity.LearningMaterialEntity;
import com.csit321G3.powertres.material.repository.LearningMaterialRepository;

@RestController
@RequestMapping("/api/material")
public class LearningMaterialController {

    private final LearningMaterialRepository materials;

    public LearningMaterialController(LearningMaterialRepository materials) {
        this.materials = materials;
    }

    @GetMapping("/getAllMaterials")
    public List<LearningMaterialEntity> getAllMaterials() {
        return materials.findAll();
    }

    @GetMapping("/getMaterialsByTopics")
    public List<LearningMaterialEntity> getMaterialsByTopics(@RequestParam List<String> topics) {
        return materials.findByTopicIn(topics);
    }
}