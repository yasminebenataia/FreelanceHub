package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BadgeService {

    private final ContractRepository contractRepository;
    private final ProposalRepository proposalRepository;
    private final FreelanceProfileRepository freelanceProfileRepository;

    public List<Map<String, Object>> getBadges(Long userId) {
        List<Map<String, Object>> badges = new ArrayList<>();

        // Récupérer les contrats et proposals
        List<Contract> contracts = contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        long completedCount = contracts.stream()
                .filter(c -> "COMPLETED".equals(c.getStatus()))
                .count();

        List<Proposal> proposals = proposalRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        long acceptedCount = proposals.stream()
                .filter(p -> "ACCEPTED".equals(p.getStatus()))
                .count();

        // Calcul du taux de succès
        double successRate = 0;
        if (!proposals.isEmpty()) {
            successRate = (acceptedCount * 100.0) / proposals.size();
        }

        // Badge 1: New Talent
        Optional<FreelanceProfile> profileOpt = freelanceProfileRepository.findByUserId(userId);
        if (profileOpt.isPresent()) {
            FreelanceProfile profile = profileOpt.get();
            if (profile.getCreatedAt() != null) {
                LocalDateTime createdAt = profile.getCreatedAt();
                if (createdAt.isAfter(LocalDateTime.now().minusMonths(1))) {
                    badges.add(Map.of(
                            "id", "new_talent",
                            "name", "New Talent",
                            "icon", "🟢",
                            "description", "Nouveau freelance sur la plateforme"
                    ));
                }
            }
        }

        // Badge 2: Top Rated
        if (acceptedCount >= 5 && completedCount >= 3) {
            badges.add(Map.of(
                    "id", "top_rated",
                    "name", "Top Rated",
                    "icon", "🔵",
                    "description", "Freelance très bien noté avec des projets réussis"
            ));
        }

        // Badge 3: Fast Responder
        if (successRate >= 70 && acceptedCount >= 3) {
            badges.add(Map.of(
                    "id", "fast_responder",
                    "name", "Fast Responder",
                    "icon", "🟣",
                    "description", "Répond rapidement aux messages et a un bon taux d'acceptation"
            ));
        }

        // Badge 4: Expert
        if (completedCount >= 10) {
            badges.add(Map.of(
                    "id", "expert",
                    "name", "Expert",
                    "icon", "🏆",
                    "description", "Plus de 10 projets terminés avec succès"
            ));
        }

        // Badge 5: Professional
        if (completedCount >= 20) {
            badges.add(Map.of(
                    "id", "professional",
                    "name", "Professional",
                    "icon", "💎",
                    "description", "Freelance professionnel avec plus de 20 projets"
            ));
        }

        // Badge 6: Rising Star
        if (acceptedCount >= 2 && profileOpt.isPresent() && profileOpt.get().getCreatedAt() != null) {
            LocalDateTime createdAt = profileOpt.get().getCreatedAt();
            if (createdAt.isAfter(LocalDateTime.now().minusMonths(3)) && acceptedCount >= 2) {
                badges.add(Map.of(
                        "id", "rising_star",
                        "name", "Rising Star",
                        "icon", "⭐",
                        "description", "Freelance prometteur avec un début réussi"
                ));
            }
        }

        return badges;
    }
}