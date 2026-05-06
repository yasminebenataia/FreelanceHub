package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.service.GroqProjectBuilderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/project-builder")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProjectBuilderController {

    private final GroqProjectBuilderService projectBuilderService;

    @PostMapping("/generate")
    public ResponseEntity<?> generateProject(@RequestBody Map<String, String> request) {
        String projectType = request.get("projectType");
        String description = request.get("description");
        String budget = request.get("budget");
        String deadline = request.get("deadline");
        String level = request.get("level");

        Map<String, String> generated = projectBuilderService.generateProject(
                projectType, description, budget, deadline, level);

        return ResponseEntity.ok(generated);
    }
}