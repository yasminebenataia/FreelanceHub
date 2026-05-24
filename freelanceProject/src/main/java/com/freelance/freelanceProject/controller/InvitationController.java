package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/invitations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InvitationController {

    private final InvitationRepository   invitationRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository         userRepository;
    private final ProjectRepository      projectRepository;

    // ── POST /api/invitations ─ Envoyer une invitation ──────
    @PostMapping
    public ResponseEntity<?> sendInvitation(@RequestBody Map<String, Object> body) {
        try {
            Long clientId    = Long.parseLong(body.get("clientId").toString());
            Long freelanceId = Long.parseLong(body.get("freelanceId").toString());
            Long projectId   = Long.parseLong(body.get("projectId").toString());
            String message   = body.getOrDefault("message", "").toString();

            // Vérifier doublon
            if (invitationRepository.existsByClientIdAndFreelanceIdAndProjectId(
                    clientId, freelanceId, projectId)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("message", "Vous avez déjà invité ce freelance pour ce projet"));
            }

            User client    = userRepository.findById(clientId)
                    .orElseThrow(() -> new RuntimeException("Client introuvable"));
            User freelance = userRepository.findById(freelanceId)
                    .orElseThrow(() -> new RuntimeException("Freelance introuvable"));
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new RuntimeException("Projet introuvable"));

            Invitation inv = Invitation.builder()
                    .client(client)
                    .freelance(freelance)
                    .project(project)
                    .message(message)
                    .build();

            invitationRepository.save(inv);

            // ✅ Notifie le freelance qu'il a reçu une invitation
            String clientName    = client.getFirstName() + " " + client.getLastName();
            String projectTitle  = project.getTitle();

            Notification notifFreelance = Notification.builder()
                    .user(freelance)
                    .message("📨 " + clientName + " vous invite sur le projet \"" + projectTitle + "\"")
                    .type("INFO")
                    .build();
            notificationRepository.save(notifFreelance);

            return ResponseEntity.ok(Map.of(
                    "message",      "Invitation envoyée avec succès",
                    "invitationId", inv.getId()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ── GET /api/invitations/freelance/{userId} ─────────────
    @GetMapping("/freelance/{userId}")
    public ResponseEntity<?> getFreelanceInvitations(@PathVariable Long userId) {
        List<Invitation> invitations =
                invitationRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(invitations.stream().map(this::toMap).toList());
    }

    // ── GET /api/invitations/client/{userId} ────────────────
    @GetMapping("/client/{userId}")
    public ResponseEntity<?> getClientInvitations(@PathVariable Long userId) {
        List<Invitation> invitations =
                invitationRepository.findByClientIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(invitations.stream().map(this::toMap).toList());
    }

    // ── PUT /api/invitations/{id}/status ────────────────────
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        return invitationRepository.findById(id).map(inv -> {
            String newStatus = body.get("status");
            inv.setStatus(newStatus);
            invitationRepository.save(inv);

            String freelanceName = inv.getFreelance().getFirstName()
                    + " " + inv.getFreelance().getLastName();
            String projectTitle  = inv.getProject().getTitle();

            // ✅ Notification au CLIENT selon la réponse
            if ("ACCEPTED".equals(newStatus)) {
                Notification notif = Notification.builder()
                        .user(inv.getClient())
                        .message("✅ " + freelanceName
                                + " a accepté votre invitation pour \""
                                + projectTitle + "\"")
                        .type("SUCCESS")
                        .build();
                notificationRepository.save(notif);
            }

            if ("REFUSED".equals(newStatus)) {
                Notification notif = Notification.builder()
                        .user(inv.getClient())
                        .message("❌ " + freelanceName
                                + " a refusé votre invitation pour \""
                                + projectTitle + "\"")
                        .type("WARNING")
                        .build();
                notificationRepository.save(notif);
            }

            return ResponseEntity.ok(Map.of("message", "Statut mis à jour"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Helper ──────────────────────────────────────────────
    private Map<String, Object> toMap(Invitation inv) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",           inv.getId());
        map.put("projectId",    inv.getProject().getId());
        map.put("projectTitle", inv.getProject().getTitle());
        map.put("clientId",     inv.getClient().getId());
        map.put("clientName",   inv.getClient().getFirstName()
                + " " + inv.getClient().getLastName());
        map.put("freelanceId",  inv.getFreelance().getId());
        map.put("freelanceName",inv.getFreelance().getFirstName()
                + " " + inv.getFreelance().getLastName());
        map.put("message",      inv.getMessage() != null ? inv.getMessage() : "");
        map.put("status",       inv.getStatus());
        map.put("createdAt",    inv.getCreatedAt().toString());
        return map;
    }
}