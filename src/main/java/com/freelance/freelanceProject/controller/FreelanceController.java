package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.CvAnalysisResponse;
import com.freelance.freelanceProject.dto.FreelanceProfileRequest;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.repository.ContractRepository;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.service.CvParserService;
import com.freelance.freelanceProject.service.FreelanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/freelance")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class FreelanceController {

    private final CvParserService cvParserService;
    private final FreelanceService freelanceService;
    private final FreelanceProfileRepository freelanceProfileRepository;
    private final ContractRepository contractRepository;

    @PostMapping("/analyze-cv")
    public ResponseEntity<CvAnalysisResponse> analyzeCv(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userId", required = false) Long userId
    ) {
        List<String> skills = cvParserService.extractSkillsFromPdf(file);
        CvAnalysisResponse response = new CvAnalysisResponse();
        response.setSkills(skills);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/profile")
    public ResponseEntity<?> saveProfile(@RequestBody FreelanceProfileRequest request) {
        try {
            freelanceService.saveProfile(request);
            return ResponseEntity.ok(Map.of("message", "Profil enregistré avec succès"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{userId}/status")
    public ResponseEntity<?> getFreelanceStatus(@PathVariable Long userId) {
        FreelanceProfile profile = freelanceProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profil non trouvé"));

        long activeProjectsCount = contractRepository.countByFreelanceIdAndStatus(userId, "ACTIVE");

        Map<String, Object> response = new HashMap<>();
        response.put("availabilityStatus", profile.getAvailabilityStatus());
        response.put("activeProjectsCount", activeProjectsCount);
        response.put("maxConcurrentProjects", profile.getMaxConcurrentProjects());
        response.put("isBusy", activeProjectsCount >= profile.getMaxConcurrentProjects());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/status")
    public ResponseEntity<?> updateFreelanceStatus(@PathVariable Long userId,
                                                   @RequestBody Map<String, String> body) {
        FreelanceProfile profile = freelanceProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profil non trouvé"));

        String newStatus = body.get("availabilityStatus");
        if (newStatus != null && (newStatus.equals("AVAILABLE") || newStatus.equals("BUSY") || newStatus.equals("ON_LEAVE"))) {
            profile.setAvailabilityStatus(newStatus);
            freelanceProfileRepository.save(profile);
        }

        return ResponseEntity.ok(Map.of("message", "Statut mis à jour", "availabilityStatus", profile.getAvailabilityStatus()));
    }
}