package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.service.FreelanceScoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/freelance-score")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FreelanceScoreController {

    private final FreelanceScoreService scoreService;

    // GET /api/freelance-score/{userId}
    @GetMapping("/{userId}")
    public ResponseEntity<?> getScore(@PathVariable Long userId) {
        return ResponseEntity.ok(scoreService.calculateScore(userId));
    }
}