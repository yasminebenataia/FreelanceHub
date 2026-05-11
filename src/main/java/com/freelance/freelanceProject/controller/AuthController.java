package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.LoginDTO;
import com.freelance.freelanceProject.dto.RegisterDTO;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import com.freelance.freelanceProject.security.JwtService;
import com.freelance.freelanceProject.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.stream.Collectors;
import java.util.List;           // ← AJOUTER

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;  // ✅ Injecté

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterDTO dto) {

        if (userRepository.existsByEmail(dto.getEmail())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Cet email est déjà utilisé"));
        }

        User.Role role;
        try {
            role = User.Role.valueOf(dto.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Rôle invalide. Utilisez FREELANCE ou CLIENT"));
        }

        // ✅ Générer un token de vérification
        String verificationToken = UUID.randomUUID().toString();

        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .emailVerified(false)  // ← NON vérifié au départ
                .verificationToken(verificationToken)
                .tokenExpiryDate(LocalDateTime.now().plusHours(24))  // expire dans 24h
                .build();

        userRepository.save(user);

        // ✅ Envoyer l'email de vérification
        try {
            emailService.sendVerificationEmail(user.getEmail(), verificationToken, user.getFirstName());
        } catch (Exception e) {
            System.err.println("Erreur envoi email: " + e.getMessage());
            // On continue quand même, l'utilisateur pourra renvoyer l'email
        }

        String token = jwtService.generateToken(user.getEmail(), user.getId(), user.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("message",   "Inscription réussie ! Un email de vérification vous a été envoyé.");
        response.put("userId",    user.getId());
        response.put("token",     token);
        response.put("role",      user.getRole().name());
        response.put("firstName", user.getFirstName());
        response.put("lastName",  user.getLastName());
        response.put("email",     user.getEmail());
        response.put("emailVerified", false);  // ← Indique que l'email n'est pas vérifié

        return ResponseEntity.ok(response);
    }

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

        String token = jwtService.generateToken(user.getEmail(), user.getId(), user.getRole().name());

        Map<String, Object> response = new HashMap<>();
        response.put("message",       "Connexion réussie");
        response.put("userId",        user.getId());
        response.put("token",         token);
        response.put("role",          user.getRole().name());
        response.put("firstName",     user.getFirstName());
        response.put("lastName",      user.getLastName());
        response.put("email",         user.getEmail());
        response.put("photoUrl",      user.getPhotoUrl() != null ? user.getPhotoUrl() : "");
        response.put("emailVerified", user.isEmailVerified());  // ✅ Indique si l'email est vérifié

        return ResponseEntity.ok(response);
    }

    // ✅ NOUVEAU : Vérifier l'email via le token
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> body) {
        String token = body.get("token");

        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Token manquant"));
        }

        Optional<User> userOpt = userRepository.findByVerificationToken(token);

        if (userOpt.isEmpty()) {
            // ✅ AJOUT : Vérifier si l'utilisateur existe déjà avec email_verified = true
            // Problème: le token a peut-être déjà été utilisé ou l'email déjà vérifié
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Token invalide ou déjà utilisé. Votre email est peut-être déjà vérifié. Essayez de vous connecter."
            ));
        }

        User user = userOpt.get();

        // ✅ AJOUT : Vérifier si l'email est déjà vérifié (double sécurité)
        if (user.isEmailVerified()) {
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Email déjà vérifié. Vous pouvez vous connecter.",
                    "alreadyVerified", true
            ));
        }

        // Vérifier si le token n'a pas expiré
        if (user.getTokenExpiryDate() != null && user.getTokenExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Token expiré. Veuillez renvoyer un nouvel email de vérification."
            ));
        }

        // Marquer l'email comme vérifié
        user.setEmailVerified(true);
        user.setVerificationToken(null);  // Nettoyer le token
        user.setTokenExpiryDate(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Email vérifié avec succès ! Vous pouvez maintenant vous connecter."
        ));
    }
    // ✅ NOUVEAU : Renvoyer l'email de vérification
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> body) {
        String email = body.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email requis"));
        }

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Utilisateur non trouvé"));
        }

        User user = userOpt.get();

        if (user.isEmailVerified()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email déjà vérifié"));
        }

        // Générer un nouveau token
        String newToken = UUID.randomUUID().toString();
        user.setVerificationToken(newToken);
        user.setTokenExpiryDate(LocalDateTime.now().plusHours(24));
        userRepository.save(user);

        // Renvoyer l'email
        try {
            emailService.sendVerificationEmail(user.getEmail(), newToken, user.getFirstName());
            return ResponseEntity.ok(Map.of("message", "Email de vérification renvoyé avec succès"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Erreur lors de l'envoi de l'email"));
        }
    }

    @GetMapping("/me/{userId}")
    public ResponseEntity<?> getMe(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(Map.of(
                        "userId",        user.getId(),
                        "firstName",     user.getFirstName(),
                        "lastName",      user.getLastName(),
                        "email",         user.getEmail(),
                        "role",          user.getRole().name(),
                        "emailVerified", user.isEmailVerified()  // ✅ Inclus
                )))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Utilisateur introuvable")));
    }

    @PostMapping("/verify-token")
    public ResponseEntity<?> verifyToken(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        if (token == null || !jwtService.isTokenValid(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("valid", false, "message", "Token invalide ou expiré"));
        }
        return ResponseEntity.ok(Map.of(
                "valid",  true,
                "email",  jwtService.extractEmail(token),
                "userId", jwtService.extractUserId(token),
                "role",   jwtService.extractRole(token)
        ));
    }
}