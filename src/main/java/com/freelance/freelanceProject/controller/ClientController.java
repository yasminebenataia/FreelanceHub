package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.ClientProfileDTO;
import com.freelance.freelanceProject.entity.ClientProfile;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.ClientProfileRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/client")
@CrossOrigin(origins = "*")
public class ClientController {

    @Autowired
    private ClientProfileRepository clientProfileRepository;

    @Autowired
    private UserRepository userRepository;

    // ── POST /api/client/profile ───────────────────────────────
    @PostMapping("/profile")
    public ResponseEntity<?> saveProfile(@RequestBody ClientProfileDTO dto) {

        // 1. Récupérer l'utilisateur
        Optional<User> userOpt = userRepository.findById(dto.getUserId());
        if (userOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Utilisateur introuvable"));
        }

        User user = userOpt.get();

        // 2. Créer ou mettre à jour le profil
        ClientProfile profile = clientProfileRepository
                .findByUserId(dto.getUserId())
                .orElse(new ClientProfile());

        profile.setUser(user);
        profile.setCompanyName(dto.getCompanyName());
        profile.setCompanyType(dto.getCompanyType());
        profile.setTeamSize(dto.getTeamSize());
        profile.setTalentType(dto.getTalentType());
        profile.setBudget(dto.getBudget());
        profile.setUrgency(dto.getUrgency());
        profile.setDescription(dto.getDescription());

        clientProfileRepository.save(profile);

        return ResponseEntity.ok(Map.of(
                "message",   "Profil client enregistré avec succès",
                "profileId", profile.getId()
        ));
    }

    // ── GET /api/client/profile/{userId} ──────────────────────
    @GetMapping("/profile/{userId}")
    public ResponseEntity<?> getProfile(@PathVariable Long userId) {

        Optional<ClientProfile> profileOpt = clientProfileRepository.findByUserId(userId);

        if (profileOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Profil introuvable"));
        }

        ClientProfile p = profileOpt.get();

        return ResponseEntity.ok(Map.of(
                "id",          p.getId(),
                "companyName", p.getCompanyName()  != null ? p.getCompanyName()  : "",
                "companyType", p.getCompanyType()  != null ? p.getCompanyType()  : "",
                "teamSize",    p.getTeamSize()     != null ? p.getTeamSize()     : "",
                "talentType",  p.getTalentType()   != null ? p.getTalentType()   : "",
                "budget",      p.getBudget()       != null ? p.getBudget()       : "",
                "urgency",     p.getUrgency()      != null ? p.getUrgency()      : "",
                "description", p.getDescription()  != null ? p.getDescription()  : "",
                "createdAt",   p.getCreatedAt().toString()
        ));
    }
}