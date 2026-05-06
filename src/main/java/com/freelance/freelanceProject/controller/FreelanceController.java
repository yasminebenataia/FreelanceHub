package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.CvAnalysisResponse;
import com.freelance.freelanceProject.dto.FreelanceProfileRequest;
import com.freelance.freelanceProject.service.CvParserService;
import com.freelance.freelanceProject.service.FreelanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/freelance")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class FreelanceController {

    private final CvParserService cvParserService;
    private final FreelanceService freelanceService;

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
            return ResponseEntity.ok(java.util.Map.of("message", "Profil enregistré avec succès"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }
}