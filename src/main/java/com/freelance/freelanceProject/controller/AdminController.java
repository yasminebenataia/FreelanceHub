package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import com.freelance.freelanceProject.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * AdminController — routes accessibles uniquement aux utilisateurs ADMIN.
 *
 * NOTE : Ajoutez @PreAuthorize("hasRole('ADMIN')") sur chaque méthode
 *        une fois Spring Security correctement configuré.
 *        Pour l'instant, la vérification se fait manuellement via userId.
 */
@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    // ── Vérification utilitaire : l'appelant est-il ADMIN ? ──────
    private boolean isAdmin(Long adminId) {
        return userRepository.findById(adminId)
                .map(u -> u.getRole() == User.Role.ADMIN)
                .orElse(false);
    }

    // ── GET /api/admin/stats ──────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<?> getStats(@RequestHeader("X-Admin-Id") Long adminId) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Accès refusé"));
        }

        long totalUsers      = userRepository.count();
        long totalFreelances = userRepository.countByRole(User.Role.FREELANCE);
        long totalClients    = userRepository.countByRole(User.Role.CLIENT);
        long newUsersToday   = userRepository.countByCreatedAtAfter(LocalDateTime.now().minusHours(24));
        long bannedUsers     = userRepository.findByAccountStatus(User.AccountStatus.BANNED).size();
        long pendingVerif    = userRepository.findByAccountStatus(User.AccountStatus.PENDING_VERIFICATION).size();

        // IPs suspectes (>= 2 comptes)
        List<Object[]> suspiciousIps = userRepository.findSuspiciousIps(2);
        List<Map<String, Object>> fraudAlerts = suspiciousIps.stream()
                .map(row -> {
                    Map<String, Object> alert = new HashMap<>();
                    alert.put("ip", row[0]);
                    alert.put("accountCount", row[1]);
                    return alert;
                })
                .collect(Collectors.toList());

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers",      totalUsers);
        stats.put("totalFreelances", totalFreelances);
        stats.put("totalClients",    totalClients);
        stats.put("newUsersToday",   newUsersToday);
        stats.put("bannedUsers",     bannedUsers);
        stats.put("pendingVerif",    pendingVerif);
        stats.put("fraudAlerts",     fraudAlerts);

        return ResponseEntity.ok(stats);
    }

    // ── GET /api/admin/users ──────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestHeader("X-Admin-Id") Long adminId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Accès refusé"));
        }

        List<User> users;

        if (search != null && !search.isBlank()) {
            users = userRepository.searchUsers(search.trim());
        } else if (role != null && !role.isBlank()) {
            try {
                users = userRepository.findByRole(User.Role.valueOf(role.toUpperCase()));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", "Rôle invalide"));
            }
        } else if (status != null && !status.isBlank()) {
            try {
                users = userRepository.findByAccountStatus(User.AccountStatus.valueOf(status.toUpperCase()));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("message", "Statut invalide"));
            }
        } else {
            users = userRepository.findAll();
        }

        List<Map<String, Object>> result = users.stream()
                .map(this::toUserMap)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    // ── GET /api/admin/users/{userId} ─────────────────────────────
    @GetMapping("/users/{userId}")
    public ResponseEntity<?> getUser(
            @RequestHeader("X-Admin-Id") Long adminId,
            @PathVariable Long userId) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé"));
        }

        return userRepository.findById(userId)
                .map(u -> ResponseEntity.ok(toUserMap(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ── PUT /api/admin/users/{userId}/ban ─────────────────────────
    @PutMapping("/users/{userId}/ban")
    public ResponseEntity<?> banUser(
            @RequestHeader("X-Admin-Id") Long adminId,
            @PathVariable Long userId,
            @RequestBody Map<String, String> body) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé"));
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        if (user.getRole() == User.Role.ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Impossible de bannir un administrateur."));
        }

        String reason = body.getOrDefault("reason", "Violation des conditions d'utilisation");
        user.setAccountStatus(User.AccountStatus.BANNED);
        user.setBanReason(reason);
        userRepository.save(user);

        // Envoyer un email de notification
        try {
            emailService.sendBanNotification(user.getEmail(), user.getFirstName(), reason);
        } catch (Exception e) {
            System.err.println("Erreur email ban: " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                "message", "Utilisateur banni avec succès.",
                "userId", userId,
                "reason", reason
        ));
    }

    // ── PUT /api/admin/users/{userId}/unban ───────────────────────
    @PutMapping("/users/{userId}/unban")
    public ResponseEntity<?> unbanUser(
            @RequestHeader("X-Admin-Id") Long adminId,
            @PathVariable Long userId) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé"));
        }

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        user.setAccountStatus(User.AccountStatus.ACTIVE);
        user.setBanReason(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Utilisateur réactivé avec succès.", "userId", userId));
    }

    // ── DELETE /api/admin/users/{userId} ──────────────────────────
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(
            @RequestHeader("X-Admin-Id") Long adminId,
            @PathVariable Long userId) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé"));
        }

        if (adminId.equals(userId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Vous ne pouvez pas supprimer votre propre compte admin."));
        }

        if (!userRepository.existsById(userId)) {
            return ResponseEntity.notFound().build();
        }

        userRepository.deleteById(userId);
        return ResponseEntity.ok(Map.of("message", "Utilisateur supprimé.", "userId", userId));
    }

    // ── GET /api/admin/fraud ──────────────────────────────────────
    @GetMapping("/fraud")
    public ResponseEntity<?> getFraudAlerts(@RequestHeader("X-Admin-Id") Long adminId) {

        if (!isAdmin(adminId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Accès refusé"));
        }

        // 1. IPs suspectes (>= 2 comptes depuis la même IP)
        List<Object[]> suspiciousIps = userRepository.findSuspiciousIps(2);
        List<Map<String, Object>> ipAlerts = suspiciousIps.stream()
                .map(row -> {
                    String ip = (String) row[0];
                    long count = (Long) row[1];
                    List<Map<String, Object>> relatedUsers = userRepository.findAll().stream()
                            .filter(u -> ip.equals(u.getRegistrationIp()))
                            .map(this::toUserMap)
                            .collect(Collectors.toList());
                    return Map.<String, Object>of("ip", ip, "accountCount", count, "users", relatedUsers);
                })
                .collect(Collectors.toList());

        // 2. Comptes avec multiples tentatives de connexion échouées
        List<Map<String, Object>> lockedAccounts = userRepository.findAll().stream()
                .filter(u -> u.getLockedUntil() != null && u.getLockedUntil().isAfter(LocalDateTime.now()))
                .map(this::toUserMap)
                .collect(Collectors.toList());

        // 3. Comptes non vérifiés depuis plus de 48h
        List<Map<String, Object>> staleUnverified = userRepository
                .findByAccountStatus(User.AccountStatus.PENDING_VERIFICATION)
                .stream()
                .filter(u -> u.getCreatedAt().isBefore(LocalDateTime.now().minusHours(48)))
                .map(this::toUserMap)
                .collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("suspiciousIps",   ipAlerts);
        result.put("lockedAccounts",  lockedAccounts);
        result.put("staleUnverified", staleUnverified);

        return ResponseEntity.ok(result);
    }

    // ── Utilitaire : convertir User → Map (sans password) ────────
    private Map<String, Object> toUserMap(User u) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",            u.getId());
        map.put("firstName",     u.getFirstName());
        map.put("lastName",      u.getLastName());
        map.put("email",         u.getEmail());
        map.put("role",          u.getRole().name());
        map.put("accountStatus", u.getAccountStatus().name());
        map.put("emailVerified", u.isEmailVerified());
        map.put("photoUrl",      u.getPhotoUrl() != null ? u.getPhotoUrl() : "");
        map.put("createdAt",     u.getCreatedAt().toString());
        map.put("registrationIp", u.getRegistrationIp() != null ? u.getRegistrationIp() : "");
        map.put("banReason",     u.getBanReason() != null ? u.getBanReason() : "");
        map.put("failedLoginAttempts", u.getFailedLoginAttempts());
        return map;
    }
}
