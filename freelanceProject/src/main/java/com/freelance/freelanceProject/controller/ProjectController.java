package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.ProjectDTO;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.repository.ProjectRepository;
import com.freelance.freelanceProject.repository.ProposalRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import com.freelance.freelanceProject.service.GroqService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProjectController {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final FreelanceProfileRepository freelanceProfileRepository;
    private final ProposalRepository proposalRepository;
    private final GroqService groqService;

    // ── POST /api/projects ─ Créer un projet ────────────────
    @PostMapping
    public ResponseEntity<?> createProject(@RequestBody ProjectDTO dto) {

        Optional<User> userOpt = userRepository.findById(dto.getClientId());
        if (userOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Client introuvable"));
        }

        Project project = Project.builder()
                .title(dto.getTitle())
                .category(dto.getCategory())
                .budget(dto.getBudget())
                .deadline(dto.getDeadline())
                .duration(dto.getDuration())
                .description(dto.getDescription())
                .status(dto.getStatus() != null ? dto.getStatus() : "OUVERT")
                .client(userOpt.get())
                .build();

        projectRepository.save(project);

        return ResponseEntity.ok(toMap(project));
    }

    // ── GET /api/projects/client/{clientId} ─ Projets d'un client
    @GetMapping("/client/{clientId}")
    public ResponseEntity<?> getClientProjects(@PathVariable Long clientId) {
        List<Project> projects = projectRepository
                .findByClientIdOrderByCreatedAtDesc(clientId);

        List<Map<String, Object>> result = projects.stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    // ── GET /api/projects/open ─ Projets ouverts (pour freelances)
    @GetMapping("/open")
    public ResponseEntity<?> getOpenProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {

        List<Project> projects = projectRepository.findByStatusOrderByCreatedAtDesc("OUVERT");

        // Filtrer par search
        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            projects = projects.stream()
                    .filter(p -> p.getTitle().toLowerCase().contains(q) ||
                            (p.getDescription() != null && p.getDescription().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        // Filtrer par catégorie
        if (category != null && !category.isBlank() && !category.equals("Tous")) {
            projects = projects.stream()
                    .filter(p -> p.getCategory().equalsIgnoreCase(category))
                    .collect(Collectors.toList());
        }

        List<Map<String, Object>> result = projects.stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    // ── GET /api/projects/recommendations/{userId} ─ Projets recommandés pour freelance
    @GetMapping("/recommendations/{userId}")
    public ResponseEntity<?> getRecommendations(@PathVariable Long userId) {
        // 1. Charger tous les projets ouverts
        List<Project> openProjects = projectRepository.findByStatusOrderByCreatedAtDesc("OUVERT");

        if (openProjects.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        // 2. Chercher le profil freelance
        Optional<FreelanceProfile> profileOpt = freelanceProfileRepository.findByUserId(userId);

        if (profileOpt.isEmpty()) {
            // Pas de profil → retourne tous les projets ouverts
            return ResponseEntity.ok(openProjects.stream().map(this::toMap).toList());
        }

        FreelanceProfile profile = profileOpt.get();

        // 3. Demander à Groq les IDs recommandés
        List<Long> recommendedIds = groqService.getRecommendedProjectIds(profile, openProjects);

        if (recommendedIds.isEmpty()) {
            // Fallback si Groq échoue
            return ResponseEntity.ok(openProjects.stream().map(this::toMap).toList());
        }

        // 4. Retourner les projets dans l'ordre recommandé
        List<Map<String, Object>> result = recommendedIds.stream()
                .map(id -> openProjects.stream()
                        .filter(p -> p.getId().equals(id))
                        .findFirst()
                        .orElse(null))
                .filter(Objects::nonNull)
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    // ── GET /api/projects/status/{status} ─ Projets par statut
    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable String status) {
        List<Project> projects = projectRepository.findByStatusOrderByCreatedAtDesc(status);
        List<Map<String, Object>> result = projects.stream()
                .map(this::toMap)
                .toList();
        return ResponseEntity.ok(result);
    }

    // ── GET /api/projects/{id} ─ Un projet
    @GetMapping("/{id}")
    public ResponseEntity<?> getProject(@PathVariable Long id) {
        return projectRepository.findById(id)
                .map(p -> ResponseEntity.ok(toMap(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ── PUT /api/projects/{id} ─ Modifier le statut
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProject(
            @PathVariable Long id,
            @RequestBody ProjectDTO dto) {

        return projectRepository.findById(id).map(p -> {
            if (dto.getStatus() != null) p.setStatus(dto.getStatus());
            if (dto.getTitle() != null) p.setTitle(dto.getTitle());
            if (dto.getDescription() != null) p.setDescription(dto.getDescription());
            if (dto.getBudget() != null) p.setBudget(dto.getBudget());
            projectRepository.save(p);
            return ResponseEntity.ok(toMap(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── DELETE /api/projects/{id} ─ Supprimer un projet
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable Long id) {
        if (!projectRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        projectRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Projet supprimé"));
    }

    // ── Helper ──────────────────────────────────────────────
    private Map<String, Object> toMap(Project p) {
        // ✅ Compte les proposals pour ce projet
        long candidatesCount = proposalRepository.countByProjectId(p.getId());

        Map<String, Object> map = new HashMap<>();
        map.put("id", p.getId());
        map.put("title", p.getTitle());
        map.put("category", p.getCategory());
        map.put("budget", p.getBudget());
        map.put("deadline", p.getDeadline() != null ? p.getDeadline().toString() : "");
        map.put("duration", p.getDuration() != null ? p.getDuration() : "");
        map.put("description", p.getDescription() != null ? p.getDescription() : "");
        map.put("status", p.getStatus());
        map.put("createdAt", p.getCreatedAt().toString());
        map.put("candidatesCount", candidatesCount); // ✅ NOUVEAU
        return map;
    }
}