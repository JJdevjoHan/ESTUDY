package com.csit321G3.powertres.materiallog.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321G3.powertres.material.entity.LearningMaterialEntity;
import com.csit321G3.powertres.material.repository.LearningMaterialRepository;
import com.csit321G3.powertres.materiallog.dto.MaterialLogResponse;
import com.csit321G3.powertres.materiallog.entity.StudentMaterialLogEntity;
import com.csit321G3.powertres.materiallog.repository.StudentMaterialLogRepository;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.student.repository.StudentRepository;

@Service
public class MaterialLogService {

    private final StudentMaterialLogRepository logs;
    private final LearningMaterialRepository materials;
    private final StudentRepository students;
    private final UserRepository users;

    public MaterialLogService(StudentMaterialLogRepository logs, LearningMaterialRepository materials,
                              StudentRepository students, UserRepository users) {
        this.logs = logs;
        this.materials = materials;
        this.students = students;
        this.users = users;
    }

    // student marks a material as reviewed (marking it again just returns the first record)
    @Transactional
    public MaterialLogResponse markReviewed(Long userId, Long materialId) {
        if (userId == null || materialId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId and materialId are required");
        }
        StudentEntity student = findStudent(userId);
        LearningMaterialEntity material = materials.findById(materialId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Material not found"));

        StudentMaterialLogEntity log = logs
                .findByStudentStudentIdAndMaterialMaterialId(student.getStudentId(), materialId)
                .orElseGet(() -> logs.save(new StudentMaterialLogEntity(student, material)));
        return toResponse(log);
    }

    @Transactional(readOnly = true)
    public List<MaterialLogResponse> listForUser(Long userId) {
        StudentEntity student = findStudent(userId);
        return logs.findByStudentStudentIdOrderByAccessDateDesc(student.getStudentId())
                .stream().map(this::toResponse).toList();
    }

    private StudentEntity findStudent(Long userId) {
        return users.findById(userId)
                .flatMap(students::findByUser)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student account not found"));
    }

    private MaterialLogResponse toResponse(StudentMaterialLogEntity log) {
        LearningMaterialEntity m = log.getMaterial();
        return new MaterialLogResponse(log.getLogId(), m.getMaterialId(), m.getSubject(), m.getTopic(),
                m.getTitle(), m.getContentType(), log.getAccessDate());
    }
}
