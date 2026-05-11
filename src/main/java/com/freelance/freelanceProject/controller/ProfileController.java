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

import java.util.Comparator;
import java.util.Map;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ProfileController {

    private final ProfileService profileService;
    private final FreelanceProfileRepository freelanceProfileRepository;
    private final GroqFreelanceService groqFreelanceService;

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable Long userId) {
        return ResponseEntity.ok(profileService.getProfile(userId));
    }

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

    @GetMapping("/freelancers")
    public ResponseEntity<?> getAllFreelancers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String domain) {

        List<FreelanceProfile> profiles = freelanceProfileRepository.findAll();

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

        if (domain != null && !domain.isBlank() && !domain.equals("Tous")) {
            profiles = profiles.stream()
                    .filter(p -> domain.equals(p.getMainDomain()))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(profiles.stream().map(this::freelanceToMap).toList());
    }

    @GetMapping("/freelancers/recommendations/{clientId}")
    public ResponseEntity<?> getRecommendedFreelancers(@PathVariable Long clientId) {
        List<FreelanceProfile> allFreelancers = freelanceProfileRepository.findAll();

        System.out.println("=== RECOMMENDATIONS IA ===");
        System.out.println("Client ID: " + clientId);
        System.out.println("Total freelancers in DB: " + allFreelancers.size());
        allFreelancers.forEach(f -> System.out.println("  - ID:" + f.getId() + " | " + f.getUser().getFirstName() + " | Domain:" + f.getMainDomain()));

        if (allFreelancers.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        List<Long> recommendedIds = groqFreelanceService.getRecommendedFreelancerIds(clientId, allFreelancers);

        System.out.println("Recommended IDs from IA: " + recommendedIds);

        List<Map<String, Object>> result = allFreelancers.stream()
                .filter(f -> recommendedIds.contains(f.getId()))
                .sorted(Comparator.comparingInt(f -> recommendedIds.indexOf(f.getId())))
                .limit(5)
                .map(this::freelanceToMap)
                .collect(Collectors.toList());

        System.out.println("Final result count: " + result.size());
        System.out.println("==========================");

        return ResponseEntity.ok(result);
    }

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