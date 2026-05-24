package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/milestones")
@CrossOrigin(origins = "*")
public class MilestoneController {

    private final MilestoneRepository    milestoneRepository;
    private final ContractRepository     contractRepository;
    private final NotificationRepository notificationRepository;

    @Autowired
    public MilestoneController(MilestoneRepository milestoneRepository,
                               ContractRepository contractRepository,
                               NotificationRepository notificationRepository) {
        this.milestoneRepository    = milestoneRepository;
        this.contractRepository     = contractRepository;
        this.notificationRepository = notificationRepository;
    }

    // ── GET /api/milestones/contract/{contractId} ─────────────
    @GetMapping("/contract/{contractId}")
    public ResponseEntity<?> getMilestones(@PathVariable Long contractId) {
        List<Milestone> milestones = milestoneRepository.findByContractIdOrderByOrderIndex(contractId);
        return ResponseEntity.ok(milestones.stream().map(this::toMap).toList());
    }

    // ── POST /api/milestones ─ Créer une milestone ────────────
    @PostMapping
    public ResponseEntity<?> createMilestone(@RequestBody Map<String, Object> body) {
        Long contractId = Long.parseLong(body.get("contractId").toString());
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new RuntimeException("Contrat introuvable"));

        LocalDate dueDate = null;
        if (body.get("dueDate") != null && !body.get("dueDate").toString().isBlank()) {
            dueDate = LocalDate.parse(body.get("dueDate").toString());
        }

        List<Milestone> existing = milestoneRepository.findByContractIdOrderByOrderIndex(contractId);

        Milestone milestone = Milestone.builder()
                .contract(contract)
                .title(body.getOrDefault("title", "").toString())
                .description(body.getOrDefault("description", "").toString())
                .amount(Double.parseDouble(body.getOrDefault("amount", "0").toString()))
                .dueDate(dueDate)
                .orderIndex(existing.size() + 1)
                .build();

        milestoneRepository.save(milestone);
        return ResponseEntity.ok(toMap(milestone));
    }

    // ── PUT /api/milestones/{id}/complete ─ Freelance termine ─
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeMilestone(@PathVariable Long id) {
        return milestoneRepository.findById(id).map(m -> {
            m.setStatus("COMPLETED");
            m.setCompletedAt(LocalDateTime.now());
            milestoneRepository.save(m);

            String projectTitle = m.getContract().getProject().getTitle();
            Notification notif = Notification.builder()
                    .user(m.getContract().getClient())
                    .message("✅ Milestone \"" + m.getTitle() + "\" terminée pour \""
                            + projectTitle + "\". Montant à libérer : " + m.getAmount() + " DT")
                    .type("SUCCESS")
                    .build();
            notificationRepository.save(notif);

            return ResponseEntity.ok(Map.of("message", "Milestone marquée comme terminée"));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── PUT /api/milestones/{id}/pay ─ Client valide paiement ─
    @PutMapping("/{id}/pay")
    public ResponseEntity<?> payMilestone(@PathVariable Long id) {
        return milestoneRepository.findById(id).map(m -> {
            m.setStatus("PAID");
            milestoneRepository.save(m);

            Notification notif = Notification.builder()
                    .user(m.getContract().getFreelance())
                    .message("💰 Paiement de " + m.getAmount() + " DT reçu pour la milestone \""
                            + m.getTitle() + "\"")
                    .type("SUCCESS")
                    .build();
            notificationRepository.save(notif);

            return ResponseEntity.ok(Map.of("message", "Milestone payée", "amount", m.getAmount()));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── DELETE /api/milestones/{id} ───────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMilestone(@PathVariable Long id) {
        milestoneRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Milestone supprimée"));
    }

    // ── Helper ────────────────────────────────────────────────
    private Map<String, Object> toMap(Milestone m) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",           m.getId());
        map.put("title",        m.getTitle());
        map.put("description",  m.getDescription()  != null ? m.getDescription()  : "");
        map.put("amount",       m.getAmount());
        map.put("dueDate",      m.getDueDate()       != null ? m.getDueDate().toString()       : "");
        map.put("status",       m.getStatus());
        map.put("orderIndex",   m.getOrderIndex());
        map.put("completedAt",  m.getCompletedAt()   != null ? m.getCompletedAt().toString()   : "");
        map.put("contractId",   m.getContract().getId());
        map.put("projectTitle", m.getContract().getProject().getTitle());
        map.put("createdAt",    m.getCreatedAt()     != null ? m.getCreatedAt().toString()     : "");
        return map;
    }
}