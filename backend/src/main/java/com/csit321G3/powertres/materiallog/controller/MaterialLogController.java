package com.csit321G3.powertres.materiallog.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csit321G3.powertres.materiallog.dto.MaterialLogRequest;
import com.csit321G3.powertres.materiallog.dto.MaterialLogResponse;
import com.csit321G3.powertres.materiallog.service.MaterialLogService;

@RestController
@RequestMapping("/api/materiallog")
public class MaterialLogController {

    private final MaterialLogService service;

    public MaterialLogController(MaterialLogService service) {
        this.service = service;
    }

    // student: "I reviewed this material"
    @PostMapping("/markReviewed")
    public MaterialLogResponse markReviewed(@RequestBody MaterialLogRequest request) {
        return service.markReviewed(request.userId(), request.materialId());
    }

    // student: everything I marked as reviewed (newest first)
    @GetMapping("/getLogsByUser/{userId}")
    public List<MaterialLogResponse> getLogsByUser(@PathVariable Long userId) {
        return service.listForUser(userId);
    }
}
