package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.UpdateProfileRequest;
import com.freelance.freelanceProject.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.service.GroqFreelanceService;

import java.util.Map;

// Ajoute ces imports
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.service.GroqFreelanceService;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ProfileController {

    private final ProfileService profileService;

    // Ajoute cette injection dans la classe
    private final FreelanceProfileRepository freelanceProfileRepository;
    private final GroqFreelanceService groqFreelanceService;

    // GET /api/profile/{userId}
    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(profileService.getProfile(userId));
    }

    // PUT /api/profile/{userId}
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(
            @PathVariable Long userId,
            @RequestBody UpdateProfileRequest req) {
        try {
            return ResponseEntity.ok(profileService.updateProfile(userId, req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // POST /api/profile/{userId}/photo
    @PostMapping("/{userId}/photo")
    public ResponseEntity<?> uploadPhoto(
            @PathVariable Long userId,
            @RequestParam("file") MultipartFile file) {
        try {
            String url = profileService.uploadPhoto(userId, file);
            return ResponseEntity.ok(Map.of("photoUrl", url));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ── GET /api/profile/freelancers ─ Tous les freelances ──
    @GetMapping("/freelancers")
    public ResponseEntity<?> getAllFreelancers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String domain) {

        List<FreelanceProfile> profiles = freelanceProfileRepository.findAll();

        // Filtre search
        if (search != null && !search.isBlank()) {
            String q = search.toLowerCase();
            profiles = profiles.stream()
                    .filter(p ->
                            (p.getUser().getFirstName() + " " + p.getUser().getLastName())
                                    .toLowerCase().contains(q) ||
                                    (p.getMainDomain() != null && p.getMainDomain().toLowerCase().contains(q)) ||
                                    (p.getSkills() != null && p.getSkills().stream()
                                            .anyMatch(s -> s.toLowerCase().contains(q)))
                    )
                    .collect(Collectors.toList());
        }

        // Filtre domaine
        if (domain != null && !domain.isBlank() && !domain.equals("Tous")) {
            profiles = profiles.stream()
                    .filter(p -> domain.equals(p.getMainDomain()))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(profiles.stream().map(this::freelanceToMap).toList());
    }

    // ── GET /api/profile/freelancers/recommendations/{clientId} ──
    @GetMapping("/freelancers/recommendations/{clientId}")
    public ResponseEntity<?> getRecommendedFreelancers(@PathVariable Long clientId) {
        List<FreelanceProfile> profiles = freelanceProfileRepository.findAll();
        if (profiles.isEmpty()) return ResponseEntity.ok(List.of());

        List<Long> recommendedIds = groqFreelanceService.getRecommendedFreelancerIds(clientId, profiles);

        if (recommendedIds.isEmpty()) {
            return ResponseEntity.ok(
                    profiles.stream().limit(3).map(this::freelanceToMap).toList()
            );
        }

        List<java.util.Map<String, Object>> result = recommendedIds.stream()
                .map(id -> profiles.stream()
                        .filter(p -> p.getId().equals(id))
                        .findFirst().orElse(null))
                .filter(java.util.Objects::nonNull)
                .map(this::freelanceToMap)
                .toList();

        return ResponseEntity.ok(result);
    }

    // ── Helper ──────────────────────────────────────────────
    private java.util.Map<String, Object> freelanceToMap(FreelanceProfile p) {
        java.util.HashMap<String, Object> map = new java.util.HashMap<>();
        map.put("id",              p.getId());
        map.put("userId",          p.getUser().getId());
        map.put("firstName",       p.getUser().getFirstName());
        map.put("lastName",        p.getUser().getLastName());
        map.put("email",           p.getUser().getEmail());
        map.put("photoUrl",        p.getUser().getPhotoUrl() != null ? p.getUser().getPhotoUrl() : "");
        map.put("mainDomain",      p.getMainDomain() != null ? p.getMainDomain() : "");
        map.put("experienceLevel", p.getExperienceLevel() != null ? p.getExperienceLevel() : "");
        map.put("availability",    p.getAvailability() != null ? p.getAvailability() : "");
        map.put("workMode",        p.getWorkMode() != null ? p.getWorkMode() : "");
        map.put("tjm",             p.getTjm() != null ? p.getTjm() : 0);
        map.put("skills",          p.getSkills() != null ? p.getSkills() : List.of());
        map.put("bio",             p.getBio() != null ? p.getBio() : "");
        return map;
    }
}