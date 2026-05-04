package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.ProposalDTO;
import com.freelance.freelanceProject.entity.Contract;
import com.freelance.freelanceProject.entity.Notification;
import com.freelance.freelanceProject.entity.Proposal;
import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.ContractRepository;
import com.freelance.freelanceProject.repository.NotificationRepository;
import com.freelance.freelanceProject.repository.ProposalRepository;
import com.freelance.freelanceProject.repository.ProjectRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/proposals")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProposalController {

    private final ProposalRepository     proposalRepository;
    private final ProjectRepository      projectRepository;
    private final UserRepository         userRepository;
    private final NotificationRepository notificationRepository;
    private final ContractRepository     contractRepository;

    // ── POST /api/proposals ─ Créer une proposal ────────────
    @PostMapping
    public ResponseEntity<?> createProposal(@RequestBody ProposalDTO dto) {

        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new RuntimeException("Projet introuvable"));

        User freelance = userRepository.findById(dto.getFreelanceId())
                .orElseThrow(() -> new RuntimeException("Freelance introuvable"));

        if (proposalRepository.existsByProjectIdAndFreelanceId(
                dto.getProjectId(), dto.getFreelanceId())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Vous avez déjà postulé à ce projet"));
        }

        Proposal proposal = Proposal.builder()
                .project(project)
                .freelance(freelance)
                .price(dto.getPrice())
                .message(dto.getMessage())
                .status("PENDING")
                .build();

        proposalRepository.save(proposal);

        // ✅ Crée une notification pour le CLIENT
        String freelanceName = freelance.getFirstName() + " " + freelance.getLastName();
        String projectTitle  = project.getTitle();

        Notification notif = Notification.builder()
                .user(project.getClient())
                .message("📨 " + freelanceName
                        + " a postulé à votre projet \""
                        + projectTitle + "\" — Prix proposé : "
                        + dto.getPrice() + " DT")
                .type("INFO")
                .build();

        notificationRepository.save(notif);

        return ResponseEntity.ok(Map.of(
                "message",    "Proposal envoyée avec succès",
                "proposalId", proposal.getId()
        ));
    }

    // ── GET /api/proposals/project/{projectId} ─────────────
    @GetMapping("/project/{projectId}")
    public ResponseEntity<?> getProjectProposals(@PathVariable Long projectId) {
        List<Proposal> proposals = proposalRepository.findByProjectId(projectId);
        return ResponseEntity.ok(proposals.stream().map(this::toMap).toList());
    }

    // ── GET /api/proposals/freelance/{userId} ───────────────
    @GetMapping("/freelance/{userId}")
    public ResponseEntity<?> getFreelanceProposals(@PathVariable Long userId) {
        List<Proposal> proposals =
                proposalRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(proposals.stream().map(this::toMap).toList());
    }

    // ── PUT /api/proposals/{id}/status ─────────────────────
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        return proposalRepository.findById(id).map(p -> {
            String newStatus = body.get("status");
            p.setStatus(newStatus);
            proposalRepository.save(p);

            if ("ACCEPTED".equals(newStatus)) {
                // ✅ Change statut projet
                p.getProject().setStatus("EN_COURS");
                projectRepository.save(p.getProject());

                // ✅ Génère le contrat automatiquement
                boolean contractExists =
                        contractRepository.findByProposalId(p.getId()).isPresent();

                if (!contractExists) {
                    // Calcule la date de fin selon la durée
                    java.time.LocalDate endDate = null;
                    String duration = p.getProject().getDuration();
                    if (duration != null) {
                        if (duration.contains("1-3"))       endDate = java.time.LocalDate.now().plusMonths(3);
                        else if (duration.contains("3-6"))  endDate = java.time.LocalDate.now().plusMonths(6);
                        else if (duration.contains("6-12")) endDate = java.time.LocalDate.now().plusMonths(12);
                        else if (duration.contains("Long")) endDate = java.time.LocalDate.now().plusYears(1);
                        else                                endDate = java.time.LocalDate.now().plusMonths(1);
                    }

                    String terms = String.format(
                            "Le freelance %s s'engage à réaliser le projet \"%s\" pour un montant de %.2f DT. " +
                                    "Le client %s s'engage à payer le montant convenu à la livraison. " +
                                    "Toute modification du cahier des charges devra faire l'objet d'un avenant.",
                            p.getFreelance().getFirstName() + " " + p.getFreelance().getLastName(),
                            p.getProject().getTitle(),
                            p.getPrice(),
                            p.getProject().getClient().getFirstName() + " " + p.getProject().getClient().getLastName()
                    );

                    Contract contract = Contract.builder()
                            .proposal(p)
                            .project(p.getProject())
                            .client(p.getProject().getClient())
                            .freelance(p.getFreelance())
                            .price(p.getPrice())
                            .duration(p.getProject().getDuration())
                            .endDate(endDate)
                            .terms(terms)
                            .build();

                    contractRepository.save(contract);
                }

                // ✅ Notification freelance
                String clientName = p.getProject().getClient().getFirstName()
                        + " " + p.getProject().getClient().getLastName();
                Notification notif = Notification.builder()
                        .user(p.getFreelance())
                        .message("🎉 " + clientName
                                + " a accepté votre candidature pour \""
                                + p.getProject().getTitle()
                                + "\" ! Votre contrat est disponible.")
                        .type("SUCCESS")
                        .build();
                notificationRepository.save(notif);
            }

            if ("REJECTED".equals(newStatus)) {
                String clientName = p.getProject().getClient().getFirstName()
                        + " " + p.getProject().getClient().getLastName();
                Notification notif = Notification.builder()
                        .user(p.getFreelance())
                        .message("😔 " + clientName
                                + " a refusé votre candidature pour \""
                                + p.getProject().getTitle() + "\"")
                        .type("WARNING")
                        .build();
                notificationRepository.save(notif);
            }

            return ResponseEntity.ok(Map.of(
                    "message", "Statut mis à jour",
                    "status",  p.getStatus()
            ));
        }).orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(Proposal p) {
        java.util.HashMap<String, Object> map = new java.util.HashMap<>();
        map.put("id",            p.getId());
        map.put("freelanceId",   p.getFreelance().getId());
        map.put("freelanceName", p.getFreelance().getFirstName()
                + " " + p.getFreelance().getLastName());
        map.put("project",       p.getProject().getTitle());
        map.put("projectId",     p.getProject().getId());
        map.put("price",         p.getPrice());
        map.put("message",       p.getMessage() != null ? p.getMessage() : "");
        map.put("status",        p.getStatus());
        map.put("createdAt",     p.getCreatedAt().toString());
        return map;
    }
}