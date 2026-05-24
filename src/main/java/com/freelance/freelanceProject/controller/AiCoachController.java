package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.repository.*;
import com.freelance.freelanceProject.service.GroqService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/ai-coach")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AiCoachController {

    private final FreelanceProfileRepository freelanceProfileRepository;
    private final ContractRepository contractRepository;
    private final ProposalRepository proposalRepository;
    private final ReviewRepository reviewRepository;
    private final GroqService groqService;  // ← Utilise GroqService

    @PostMapping("/advice")
    public ResponseEntity<?> getAdvice(@RequestBody Map<String, Object> body) {
        Long userId = Long.parseLong(body.get("userId").toString());
        String question = body.getOrDefault("question", "").toString();

        String context = buildFreelanceContext(userId);
        String advice = groqService.getAdvice(userId, question, context);

        return ResponseEntity.ok(Map.of("advice", advice, "question", question));
    }

    @GetMapping("/tips/{userId}")
    public ResponseEntity<?> getProactiveTips(@PathVariable Long userId) {
        String context = buildFreelanceContext(userId);
        List<String> tips = groqService.getProactiveTips(context);

        return ResponseEntity.ok(Map.of("tips", tips));
    }

    private String buildFreelanceContext(Long userId) {
        StringBuilder context = new StringBuilder();

        freelanceProfileRepository.findByUserId(userId).ifPresent(p -> {
            context.append("Nom: ").append(p.getUser().getFirstName()).append(" ").append(p.getUser().getLastName()).append("\n");
            context.append("Domaine: ").append(p.getMainDomain() != null ? p.getMainDomain() : "Non défini").append("\n");
            context.append("Niveau: ").append(p.getExperienceLevel() != null ? p.getExperienceLevel() : "Non défini").append("\n");
            context.append("Compétences: ").append(p.getSkills() != null ? String.join(", ", p.getSkills()) : "Aucune").append("\n");
            context.append("TJM: ").append(p.getTjm() != null ? p.getTjm() + " DT/jour" : "Non défini").append("\n");
            context.append("Bio: ").append(p.getBio() != null ? p.getBio() : "Vide").append("\n");
        });

        long completedProjects = contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId)
                .stream().filter(c -> "COMPLETED".equals(c.getStatus())).count();
        long activeProjects = contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId)
                .stream().filter(c -> "ACTIVE".equals(c.getStatus())).count();
        long totalProposals = proposalRepository.findByFreelanceIdOrderByCreatedAtDesc(userId).size();
        long acceptedProposals = proposalRepository.findByFreelanceIdOrderByCreatedAtDesc(userId)
                .stream().filter(p -> "ACCEPTED".equals(p.getStatus())).count();

        Double avgRating = reviewRepository.findAverageRatingByFreelanceId(userId);

        context.append("Projets terminés: ").append(completedProjects).append("\n");
        context.append("Projets actifs: ").append(activeProjects).append("\n");
        context.append("Candidatures envoyées: ").append(totalProposals).append(" (").append(acceptedProposals).append(" acceptées)\n");
        if (avgRating != null) {
            context.append("Note moyenne: ").append(String.format("%.1f", avgRating)).append("/5\n");
        }

        return context.toString();
    }
}