package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.Portfolio;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.PortfolioRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/portfolio")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PortfolioController {

    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;

    // GET /api/portfolio/{freelanceId}
    @GetMapping("/{freelanceId}")
    public ResponseEntity<?> getPortfolio(@PathVariable Long freelanceId) {
        List<Portfolio> items = portfolioRepository.findByFreelanceIdOrderByCreatedAtDesc(freelanceId);
        return ResponseEntity.ok(items.stream().map(this::toMap).toList());
    }

    // POST /api/portfolio
    @PostMapping
    public ResponseEntity<?> addPortfolioItem(@RequestBody Map<String, Object> body) {
        Long freelanceId = Long.parseLong(body.get("freelanceId").toString());
        User freelance = userRepository.findById(freelanceId)
                .orElseThrow(() -> new RuntimeException("Freelance introuvable"));

        Portfolio item = Portfolio.builder()
                .freelance(freelance)
                .title(body.getOrDefault("title", "").toString())
                .description(body.getOrDefault("description", "").toString())
                .imageUrl(body.getOrDefault("imageUrl", "").toString())
                .projectUrl(body.getOrDefault("projectUrl", "").toString())
                .technologies(body.getOrDefault("technologies", "").toString())
                .build();

        portfolioRepository.save(item);
        return ResponseEntity.ok(toMap(item));
    }

    // PUT /api/portfolio/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePortfolioItem(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        return portfolioRepository.findById(id).map(item -> {
            if (body.containsKey("title")) item.setTitle(body.get("title").toString());
            if (body.containsKey("description")) item.setDescription(body.get("description").toString());
            if (body.containsKey("imageUrl")) item.setImageUrl(body.get("imageUrl").toString());
            if (body.containsKey("projectUrl")) item.setProjectUrl(body.get("projectUrl").toString());
            if (body.containsKey("technologies")) item.setTechnologies(body.get("technologies").toString());
            portfolioRepository.save(item);
            return ResponseEntity.ok(toMap(item));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/portfolio/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePortfolioItem(@PathVariable Long id) {
        portfolioRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Projet supprimé"));
    }

    private Map<String, Object> toMap(Portfolio p) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", p.getId());
        map.put("title", p.getTitle() != null ? p.getTitle() : "");
        map.put("description", p.getDescription() != null ? p.getDescription() : "");
        map.put("imageUrl", p.getImageUrl() != null ? p.getImageUrl() : "");
        map.put("projectUrl", p.getProjectUrl() != null ? p.getProjectUrl() : "");
        map.put("technologies", p.getTechnologies() != null ? p.getTechnologies() : "");
        map.put("createdAt", p.getCreatedAt() != null ? p.getCreatedAt().toString() : "");
        return map;
    }
}