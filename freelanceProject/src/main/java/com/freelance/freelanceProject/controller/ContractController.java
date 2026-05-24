package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.Contract;
import com.freelance.freelanceProject.repository.ContractRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ContractController {

    private final ContractRepository contractRepository;

    // ── GET /api/contracts/freelance/{userId} ───────────────
    @GetMapping("/freelance/{userId}")
    public ResponseEntity<?> getFreelanceContracts(@PathVariable Long userId) {
        List<Contract> contracts =
                contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(contracts.stream().map(this::toMap).toList());
    }

    // ── GET /api/contracts/client/{userId} ──────────────────
    @GetMapping("/client/{userId}")
    public ResponseEntity<?> getClientContracts(@PathVariable Long userId) {
        List<Contract> contracts =
                contractRepository.findByClientIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(contracts.stream().map(this::toMap).toList());
    }

    // ── GET /api/contracts/proposal/{proposalId} ────────────
    @GetMapping("/proposal/{proposalId}")
    public ResponseEntity<?> getByProposal(@PathVariable Long proposalId) {
        return contractRepository.findByProposalId(proposalId)
                .map(c -> ResponseEntity.ok(toMap(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ── GET /api/contracts/{id} ─────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<?> getContract(@PathVariable Long id) {
        return contractRepository.findById(id)
                .map(c -> ResponseEntity.ok(toMap(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(Contract c) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",              c.getId());
        map.put("proposalId",      c.getProposal().getId());
        map.put("projectId",       c.getProject().getId());
        map.put("projectTitle",    c.getProject().getTitle());
        map.put("projectCategory", c.getProject().getCategory());
        map.put("projectDescription", c.getProject().getDescription() != null
                ? c.getProject().getDescription() : "");
        map.put("clientId",        c.getClient().getId());
        map.put("clientName",      c.getClient().getFirstName()
                + " " + c.getClient().getLastName());
        map.put("clientEmail",     c.getClient().getEmail());
        map.put("freelanceId",     c.getFreelance().getId());
        map.put("freelanceName",   c.getFreelance().getFirstName()
                + " " + c.getFreelance().getLastName());
        map.put("freelanceEmail",  c.getFreelance().getEmail());
        map.put("price",           c.getPrice());
        map.put("duration",        c.getDuration() != null ? c.getDuration() : "");
        map.put("startDate",       c.getStartDate() != null
                ? c.getStartDate().toString() : "");
        map.put("endDate",         c.getEndDate() != null
                ? c.getEndDate().toString() : "");
        map.put("status",          c.getStatus());
        map.put("terms",           c.getTerms() != null ? c.getTerms() : "");
        map.put("createdAt",       c.getCreatedAt().toString());
        return map;
    }
}