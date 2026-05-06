package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.service.BadgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/badges")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BadgeController {

    private final BadgeService badgeService;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getBadges(@PathVariable Long userId) {
        return ResponseEntity.ok(badgeService.getBadges(userId));
    }
}