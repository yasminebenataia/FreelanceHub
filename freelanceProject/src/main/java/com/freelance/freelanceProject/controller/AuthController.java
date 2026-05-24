package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.LoginDTO;
import com.freelance.freelanceProject.dto.RegisterDTO;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // ── POST /api/auth/register ────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterDTO dto) {

        if (userRepository.existsByEmail(dto.getEmail())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Cet email est déjà utilisé"));
        }

        // Convertir String → enum Role
        User.Role role;
        try {
            role = User.Role.valueOf(dto.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Rôle invalide. Utilisez FREELANCE ou CLIENT"));
        }

        // Builder Lombok
        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .build();

        userRepository.save(user);

        String token = UUID.randomUUID().toString();

        return ResponseEntity.ok(Map.of(
                "message",   "Inscription réussie",
                "userId",    user.getId(),
                "token",     token,
                "role",      user.getRole().name(),
                "firstName", user.getFirstName(),
                "lastName",  user.getLastName(),
                "email",     user.getEmail()
        ));
    }

    // ── POST /api/auth/login ───────────────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO dto) {

        Optional<User> userOpt = userRepository.findByEmail(dto.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email ou mot de passe incorrect"));
        }

        User user = userOpt.get();

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email ou mot de passe incorrect"));
        }

        String token = UUID.randomUUID().toString();

        // ✅ Utilise HashMap car Map.of() n'accepte pas les valeurs null
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("message",   "Connexion réussie");
        response.put("userId",    user.getId());
        response.put("token",     token);
        response.put("role",      user.getRole().name());
        response.put("firstName", user.getFirstName());
        response.put("lastName",  user.getLastName());
        response.put("email",     user.getEmail());
        response.put("photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : ""); // ✅ AJOUT

        return ResponseEntity.ok(response);
    }

    // ── GET /api/auth/me/{userId} ──────────────────────────────
    @GetMapping("/me/{userId}")
    public ResponseEntity<?> getMe(@PathVariable Long userId) {

        Optional<User> userOpt = userRepository.findById(userId);

        if (userOpt.isEmpty()) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Utilisateur introuvable"));
        }

        User user = userOpt.get();

        return ResponseEntity.ok(Map.of(
                "userId",    user.getId(),
                "firstName", user.getFirstName(),
                "lastName",  user.getLastName(),
                "email",     user.getEmail(),
                "role",      user.getRole().name()
        ));
    }
}