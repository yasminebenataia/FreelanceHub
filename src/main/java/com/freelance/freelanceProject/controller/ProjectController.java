package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.ProjectDTO;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.*;
import com.freelance.freelanceProject.service.GroqService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProjectController {

    // =========================================================
    // DEPENDENCIES
    // =========================================================

    private final ProjectRepository        projectRepository;
    private final UserRepository           userRepository;
    private final FreelanceProfileRepository freelanceProfileRepository;
    private final ProposalRepository       proposalRepository;
    private final GroqService              groqService;
    // =========================================================
    // VALID STATUSES
    // =========================================================

    private static final Set<String> VALID_STATUSES = Set.of(
            "OUVERT", "EN_COURS", "TERMINE", "ANNULE"
    );

    // =========================================================
    // CREATE
    // =========================================================

    /**
     * POST /api/projects
     * Creates a new project for a client.
     */
    @PostMapping
    public ResponseEntity<?> createProject(@RequestBody ProjectDTO dto) {

        // Validate required fields
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            return badRequest("Le titre est obligatoire");
        }
        if (dto.getCategory() == null || dto.getCategory().isBlank()) {
            return badRequest("La catégorie est obligatoire");
        }
        if (dto.getClientId() == null) {
            return badRequest("L'identifiant du client est obligatoire");
        }

        // Find client
        Optional<User> userOpt = userRepository.findById(dto.getClientId());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Client introuvable avec l'ID: " + dto.getClientId()));
        }

        Project project = Project.builder()
                .title(dto.getTitle().trim())
                .category(dto.getCategory().trim())
                .budget(dto.getBudget())
                .deadline(dto.getDeadline())
                .duration(dto.getDuration())
                .description(dto.getDescription())
                .status(dto.getStatus() != null ? dto.getStatus() : "OUVERT")
                .client(userOpt.get())
                .build();

        Project saved = projectRepository.save(project);
        log.info("✅ Project created: id={} title='{}' clientId={}",
                saved.getId(), saved.getTitle(), dto.getClientId());

        return ResponseEntity.status(HttpStatus.CREATED).body(toMap(saved));
    }

    // =========================================================
    // READ
    // =========================================================

    /**
     * GET /api/projects/{id}
     * Returns a single project by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getProject(@PathVariable Long id) {
        return projectRepository.findById(id)
                .map(p -> ResponseEntity.ok(toMap(p)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * GET /api/projects/client/{clientId}
     * Returns all projects belonging to a client.
     */
    @GetMapping("/client/{clientId}")
    public ResponseEntity<?> getClientProjects(@PathVariable Long clientId) {

        if (!userRepository.existsById(clientId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Client introuvable"));
        }

        List<Map<String, Object>> result = projectRepository
                .findByClientIdOrderByCreatedAtDesc(clientId)
                .stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/projects/open?search=&category=
     * Returns open projects with optional filtering.
     *
     * Examples:
     *   GET /api/projects/open
     *   GET /api/projects/open?search=react
     *   GET /api/projects/open?category=Développement Web
     *   GET /api/projects/open?search=api&category=Backend
     */
    @GetMapping("/open")
    public ResponseEntity<?> getOpenProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {

        // Use DB-level filtering when possible
        String normalizedCategory = (category != null && !category.isBlank()
                && !category.equalsIgnoreCase("Tous"))
                ? category.trim()
                : null;

        String normalizedSearch = (search != null && !search.isBlank())
                ? search.trim()
                : null;
        List<Project> projects = projectRepository.findByStatusOrderByCreatedAtDesc("OUVERT");

        if (normalizedSearch != null) {
            String q = normalizedSearch.toLowerCase();
            projects = projects.stream()
                    .filter(p -> p.getTitle().toLowerCase().contains(q) ||
                            (p.getDescription() != null && p.getDescription().toLowerCase().contains(q)))
                    .collect(java.util.stream.Collectors.toList());
        }

        if (normalizedCategory != null) {
            String cat = normalizedCategory;
            projects = projects.stream()
                    .filter(p -> cat.equalsIgnoreCase(p.getCategory()))
                    .collect(java.util.stream.Collectors.toList());
        }

        List<Map<String, Object>> result = projects.stream()
                .map(this::toMap)
                .toList();

        log.debug("GET /open → {} projects (search='{}', category='{}')",
                result.size(), search, category);

        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/projects/status/{status}
     * Returns projects filtered by status.
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable String status) {

        if (!VALID_STATUSES.contains(status.toUpperCase())) {
            return badRequest("Statut invalide. Valeurs acceptées: " + VALID_STATUSES);
        }

        List<Map<String, Object>> result = projectRepository
                .findByStatusOrderByCreatedAtDesc(status)
                .stream()
                .map(this::toMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/projects/categories
     * Returns all distinct project categories.
     */
    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        List<String> categories = projectRepository.findDistinctCategories();
        return ResponseEntity.ok(Map.of("categories", categories));
    }

    // =========================================================
    // AI RECOMMENDATIONS
    // =========================================================

    /**
     * GET /api/projects/recommendations/{userId}
     * Returns AI-ranked projects suited to the freelancer's profile.
     *
     * Flow:
     *  1. Load open projects
     *  2. Load freelancer profile → if missing, return plain list
     *  3. Ask Gemini to rank project IDs
     *  4. Return ordered, filtered project list
     */
    @GetMapping("/recommendations/{userId}")
    public ResponseEntity<?> getRecommendations(@PathVariable Long userId) {

        List<Project> openProjects = projectRepository.findByStatusOrderByCreatedAtDesc("OUVERT");

        if (openProjects.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        Optional<FreelanceProfile> profileOpt = freelanceProfileRepository.findByUserId(userId);

        // ✅ Si pas de profil freelance, retourner une liste VIDE
        if (profileOpt.isEmpty()) {
            log.info("No profile found for userId={}, returning empty recommendations", userId);
            return ResponseEntity.ok(List.of());  // ← Pas tous les projets !
        }

        FreelanceProfile profile = profileOpt.get();
        String freelancerSpecialty = profile.getMainDomain(); // Ex: "Développement Web"

        log.info("Freelancer specialty: {}", freelancerSpecialty);

        // ✅ Filtrer les projets par spécialité du freelance
        List<Project> filteredProjects = openProjects.stream()
                .filter(project -> {
                    // Si le freelance a une spécialité, ne garder que les projets correspondants
                    if (freelancerSpecialty != null && !freelancerSpecialty.isBlank()) {
                        return project.getCategory() != null &&
                                project.getCategory().equalsIgnoreCase(freelancerSpecialty);
                    }
                    return true;
                })
                .collect(Collectors.toList());

        log.info("Filtered {} projects by specialty '{}' (from {} total)",
                filteredProjects.size(), freelancerSpecialty, openProjects.size());

        // ✅ Si aucun projet dans sa spécialité, retourner liste vide
        if (filteredProjects.isEmpty()) {
            log.info("No projects found for specialty: {}", freelancerSpecialty);
            return ResponseEntity.ok(List.of());
        }

        // ✅ Optionnel : Trier par pertinence (score)
        List<Map<String, Object>> result = filteredProjects.stream()
                .map(this::toMap)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    // =========================================================
    // UPDATE
    // =========================================================

    /**
     * PUT /api/projects/{id}
     * Full or partial update of a project (null fields are ignored).
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProject(
            @PathVariable Long id,
            @RequestBody ProjectDTO dto) {

        return projectRepository.findById(id)
                .map(p -> {
                    // Apply only non-null changes
                    if (dto.getTitle()       != null) p.setTitle(dto.getTitle().trim());
                    if (dto.getDescription() != null) p.setDescription(dto.getDescription());
                    if (dto.getCategory()    != null) p.setCategory(dto.getCategory().trim());
                    if (dto.getBudget()      != null) p.setBudget(dto.getBudget());
                    if (dto.getDuration()    != null) p.setDuration(dto.getDuration());
                    if (dto.getDeadline()    != null) p.setDeadline(dto.getDeadline());

                    if (dto.getStatus() != null) {
                        if (!VALID_STATUSES.contains(dto.getStatus().toUpperCase())) {
                            // Can't return from lambda easily; log and skip
                            log.warn("Invalid status '{}' ignored for project {}", dto.getStatus(), id);
                        } else {
                            p.setStatus(dto.getStatus());
                        }
                    }

                    Project saved = projectRepository.save(p);
                    log.info("✏️  Project updated: id={}", id);
                    return ResponseEntity.ok(toMap(saved));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * PATCH /api/projects/{id}/status
     * Updates only the status field.
     * Body: { "status": "EN_COURS" }
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String newStatus = body.get("status");

        if (newStatus == null || newStatus.isBlank()) {
            return badRequest("Le champ 'status' est requis");
        }
        if (!VALID_STATUSES.contains(newStatus.toUpperCase())) {
            return badRequest("Statut invalide. Valeurs acceptées: " + VALID_STATUSES);
        }

        return projectRepository.findById(id)
                .map(p -> {
                    String oldStatus = p.getStatus();
                    p.setStatus(newStatus);
                    projectRepository.save(p);
                    log.info("🔄 Project {} status: {} → {}", id, oldStatus, newStatus);
                    return ResponseEntity.ok(Map.of(
                            "id",        id,
                            "oldStatus", oldStatus,
                            "newStatus", newStatus,
                            "message",   "Statut mis à jour avec succès"
                    ));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // =========================================================
    // DELETE
    // =========================================================

    /**
     * DELETE /api/projects/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable Long id) {

        if (!projectRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        projectRepository.deleteById(id);
        log.info("🗑️  Project deleted: id={}", id);
        return ResponseEntity.ok(Map.of("message", "Projet supprimé avec succès", "id", id));
    }

    // =========================================================
    // STATISTICS
    // =========================================================

    /**
     * GET /api/projects/stats/{clientId}
     * Returns project counts per status for a client's dashboard.
     */
    @GetMapping("/stats/{clientId}")
    public ResponseEntity<?> getClientStats(@PathVariable Long clientId) {

        Map<String, Object> stats = new HashMap<>();
        for (String status : VALID_STATUSES) {
            stats.put(status, projectRepository.countByClientIdAndStatus(clientId, status));
        }

        long total = VALID_STATUSES.stream()
                .mapToLong(s -> (Long) stats.get(s))
                .sum();
        stats.put("TOTAL", total);

        return ResponseEntity.ok(stats);
    }

    // =========================================================
    // PRIVATE HELPERS
    // =========================================================

    /**
     * Converts a Project entity to a response map.
     * Keeps the controller self-contained (no extra DTO class needed).
     */
    private Map<String, Object> toMap(Project p) {
        long candidatesCount = proposalRepository.countByProjectId(p.getId());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id",              p.getId());
        map.put("title",           p.getTitle());
        map.put("category",        p.getCategory());
        map.put("budget",          p.getBudget() != null ? p.getBudget().doubleValue() : 0.0);  // ← ICI
        map.put("deadline",        p.getDeadline()   != null ? p.getDeadline().toString()   : "");
        map.put("duration",        p.getDuration()   != null ? p.getDuration()               : "");
        map.put("description",     p.getDescription()!= null ? p.getDescription()            : "");
        map.put("status",          p.getStatus());
        map.put("createdAt",       p.getCreatedAt().toString());
        map.put("updatedAt",       p.getUpdatedAt()  != null ? p.getUpdatedAt().toString()   : "");
        map.put("candidatesCount", candidatesCount);

        if (p.getClient() != null) {
            map.put("clientId",   p.getClient().getId());
            map.put("clientName",
                    p.getClient().getFirstName() + " " + p.getClient().getLastName());
        }

        return map;
    }

    /** Convenience method for 400 responses. */
    private ResponseEntity<Map<String, Object>> badRequest(String message) {
        return ResponseEntity.badRequest()
                .body(Map.of("message", message));
    }
}