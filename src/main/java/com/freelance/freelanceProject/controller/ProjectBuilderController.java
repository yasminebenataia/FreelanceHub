package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.service.GroqProjectBuilderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/project-builder")  // ✅ CORRIGÉ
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

        System.out.println("📝 Génération IA - Type: " + projectType);
        System.out.println("📝 Budget: " + budget);
        System.out.println("📝 Description: " + (description != null ? description.substring(0, Math.min(100, description.length())) : "null"));

        Map<String, String> generated = projectBuilderService.generateProject(
                projectType, description, budget, deadline, level);

        if (generated.containsKey("error")) {
            System.err.println("❌ Erreur IA: " + generated.get("error"));
            return ResponseEntity.badRequest().body(generated);
        }

        System.out.println("✅ Projet généré avec succès");
        return ResponseEntity.ok(generated);
    }
}