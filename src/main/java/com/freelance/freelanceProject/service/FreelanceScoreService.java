package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.Contract;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.Proposal;
import com.freelance.freelanceProject.repository.ContractRepository;
import com.freelance.freelanceProject.repository.FreelanceProfileRepository;
import com.freelance.freelanceProject.repository.ProposalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class
FreelanceScoreService {

    private final FreelanceProfileRepository freelanceProfileRepository;
    private final ProposalRepository proposalRepository;
    private final ContractRepository contractRepository;

    public Map<String, Object> calculateScore(Long userId) {
        Optional<FreelanceProfile> profileOpt = freelanceProfileRepository.findByUserId(userId);

        if (profileOpt.isEmpty()) {
            return Map.of(
                    "score", 0,
                    "level", "Beginner",
                    "totalProjects", 0,
                    "successRate", 0,
                    "tjm", 0,
                    "completedFields", 0,
                    "message", "Profil non trouvé"
            );
        }

        FreelanceProfile profile = profileOpt.get();
        int score = 0;

        int completedFields = 0;
        if (profile.getSkills() != null && !profile.getSkills().isEmpty()) completedFields++;
        if (profile.getBio() != null && !profile.getBio().isBlank()) completedFields++;
        if (profile.getMainDomain() != null && !profile.getMainDomain().isBlank()) completedFields++;
        if (profile.getExperienceLevel() != null && !profile.getExperienceLevel().isBlank()) completedFields++;
        if (profile.getTjm() != null && profile.getTjm() > 0) completedFields++;
        if (profile.getAvailability() != null && !profile.getAvailability().isBlank()) completedFields++;
        if (profile.getWorkMode() != null && !profile.getWorkMode().isBlank()) completedFields++;

        score += Math.min(completedFields, 5) * 4;

        List<Contract> allContracts = contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        List<Contract> completedContracts = allContracts.stream()
                .filter(c -> "COMPLETED".equals(c.getStatus()))
                .toList();
        int projectCount = completedContracts.size();
        score += Math.min(projectCount, 30);

        List<Proposal> proposals = proposalRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        long totalProposals = proposals.size();
        long acceptedProposals = proposals.stream()
                .filter(p -> "ACCEPTED".equals(p.getStatus()))
                .count();

        double successRate = 0;
        if (totalProposals > 0) {
            successRate = (acceptedProposals * 100.0) / totalProposals;
            score += Math.min((int) (successRate * 0.2), 20);
        }

        if (profile.getTjm() != null && profile.getTjm() > 0) {
            if (profile.getTjm() > 800) score += 15;
            else if (profile.getTjm() > 500) score += 10;
            else if (profile.getTjm() > 300) score += 5;
        }

        String level = profile.getExperienceLevel();
        if (level != null) {
            if (level.toLowerCase().contains("expert")) score += 15;
            else if (level.toLowerCase().contains("senior")) score += 12;
            else if (level.toLowerCase().contains("intermédiaire") || level.toLowerCase().contains("intermediaire")) score += 8;
            else if (level.toLowerCase().contains("junior")) score += 5;
            else if (level.toLowerCase().contains("débutant") || level.toLowerCase().contains("debutant")) score += 3;
        }

        long activeContracts = allContracts.stream()
                .filter(c -> "ACTIVE".equals(c.getStatus()))
                .count();
        score += Math.min(activeContracts, 5);

        score = Math.min(score, 100);

        String levelLabel;
        if (score < 40) levelLabel = "Beginner";
        else if (score < 70) levelLabel = "Intermediate";
        else levelLabel = "Expert";

        return Map.of(
                "score", score,
                "level", levelLabel,
                "totalProjects", projectCount,
                "successRate", (int) Math.round(successRate),
                "tjm", profile.getTjm() != null ? profile.getTjm() : 0,
                "completedFields", completedFields,
                "activeProjects", activeContracts
        );
    }
}