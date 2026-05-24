package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.dto.LoginDTO;
import com.freelance.freelanceProject.dto.RegisterDTO;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import com.freelance.freelanceProject.service.EmailService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // ── Domaines jetables à bloquer (fraude) ─────────────────────
    private static final Set<String> DISPOSABLE_DOMAINS = Set.of(
            "mailinator.com", "guerrillamail.com", "tempmail.com", "throwam.com",
            "yopmail.com", "sharklasers.com", "guerrillamailblock.com", "grr.la",
            "guerrillamail.info", "guerrillamail.biz", "guerrillamail.de",
            "guerrillamail.net", "guerrillamail.org", "spam4.me", "trashmail.com",
            "trashmail.me", "trashmail.net", "dispostable.com", "maildrop.cc",
            "10minutemail.com", "fakeinbox.com", "mailnull.com", "spamgourmet.com"
    );

    // ── POST /api/auth/register ───────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterDTO dto, HttpServletRequest request) {

        // 1. Vérifier si email déjà utilisé
        if (userRepository.existsByEmail(dto.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Cet email est déjà utilisé"));
        }

        // 2. Détection domaine jetable (fraude)
        String emailDomain = dto.getEmail().substring(dto.getEmail().lastIndexOf('@') + 1).toLowerCase();
        if (DISPOSABLE_DOMAINS.contains(emailDomain)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "message", "Adresse email non acceptée. Veuillez utiliser une adresse email professionnelle.",
                            "fraudDetected", true,
                            "reason", "DISPOSABLE_EMAIL"
                    ));
        }

        // 3. Détection IP multiple (fraude) — même IP, 3 comptes max en 24h
        String clientIp = getClientIp(request);
        long recentRegistrations = userRepository.countRecentRegistrationsByIp(clientIp,
                LocalDateTime.now().minusHours(24));
        if (recentRegistrations >= 3) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of(
                            "message", "Trop de comptes créés depuis cette adresse. Réessayez dans 24h.",
                            "fraudDetected", true,
                            "reason", "IP_RATE_LIMIT"
                    ));
        }

        // 4. Valider le rôle
        User.Role role;
        try {
            role = User.Role.valueOf(dto.getRole().toUpperCase());
            if (role == User.Role.ADMIN) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message", "Impossible de créer un compte admin via l'inscription publique."));
            }
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Rôle invalide. Utilisez FREELANCE ou CLIENT"));
        }

        // 5. Générer le token de vérification email
        String verificationToken = UUID.randomUUID().toString();

        // 6. Créer l'utilisateur avec statut PENDING_VERIFICATION
        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .role(role)
                .emailVerified(false)
                .emailVerificationToken(verificationToken)
                .verificationTokenExpiry(LocalDateTime.now().plusHours(24))
                .accountStatus(User.AccountStatus.PENDING_VERIFICATION)
                .registrationIp(clientIp)
                .build();

        userRepository.save(user);

        // 7. Envoyer l'email de vérification
        try {
            emailService.sendVerificationEmail(user.getEmail(), verificationToken, user.getFirstName());
        } catch (Exception e) {
            // Log l'erreur mais ne bloque pas l'inscription
            System.err.println("Erreur envoi email: " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of(
                "message", "Inscription réussie ! Vérifiez votre boîte email pour activer votre compte.",
                "emailSent", true,
                "userId", user.getId()
        ));
    }

    // ── GET /api/auth/verify-email ────────────────────────────────
    @GetMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {

        Optional<User> userOpt = userRepository.findByEmailVerificationToken(token);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Lien de vérification invalide ou déjà utilisé."));
        }

        User user = userOpt.get();

        if (user.getVerificationTokenExpiry().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "message", "Lien expiré. Demandez un nouveau lien de vérification.",
                            "expired", true
                    ));
        }

        // Activer le compte
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        user.setVerificationTokenExpiry(null);
        user.setAccountStatus(User.AccountStatus.ACTIVE);
        userRepository.save(user);

        // Rediriger vers le frontend avec succès
        return ResponseEntity.status(HttpStatus.FOUND)
                .header("Location", "http://localhost:5173/login?verified=true")
                .build();
    }

    // ── POST /api/auth/resend-verification ───────────────────────
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Si cet email existe, un lien a été renvoyé."));
        }

        User user = userOpt.get();
        if (user.isEmailVerified()) {
            return ResponseEntity.ok(Map.of("message", "Cet email est déjà vérifié."));
        }

        String newToken = UUID.randomUUID().toString();
        user.setEmailVerificationToken(newToken);
        user.setVerificationTokenExpiry(LocalDateTime.now().plusHours(24));
        userRepository.save(user);

        try {
            emailService.sendVerificationEmail(user.getEmail(), user.getFirstName(), newToken);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erreur lors de l'envoi de l'email. Réessayez plus tard."));
        }

        return ResponseEntity.ok(Map.of("message", "Email de vérification renvoyé avec succès."));
    }

    // ── POST /api/auth/login ──────────────────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO dto, HttpServletRequest request) {

        Optional<User> userOpt = userRepository.findByEmail(dto.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email ou mot de passe incorrect"));
        }

        User user = userOpt.get();

        // Vérifier si le compte est verrouillé (trop de tentatives)
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(LocalDateTime.now())) {
            long minutesLeft = java.time.Duration.between(LocalDateTime.now(), user.getLockedUntil()).toMinutes();
            return ResponseEntity.status(HttpStatus.LOCKED)
                    .body(Map.of("message",
                            "Compte temporairement verrouillé suite à trop de tentatives. Réessayez dans " + minutesLeft + " minute(s)."));
        }

        // Vérifier le mot de passe
        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            // Incrémenter les tentatives échouées
            int attempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(attempts);
            if (attempts >= 5) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(30));
                user.setFailedLoginAttempts(0);
                userRepository.save(user);
                return ResponseEntity.status(HttpStatus.LOCKED)
                        .body(Map.of("message", "Trop de tentatives. Compte verrouillé 30 minutes."));
            }
            userRepository.save(user);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Email ou mot de passe incorrect",
                            "attemptsLeft", 5 - attempts));
        }

        // Vérifier si l'email est validé
        if (!user.isEmailVerified()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message", "Votre email n'est pas encore vérifié. Consultez votre boîte email.",
                            "emailNotVerified", true,
                            "email", user.getEmail()
                    ));
        }

        // Vérifier le statut du compte
        if (user.getAccountStatus() == User.AccountStatus.BANNED) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message", "Votre compte a été suspendu. Contactez le support.",
                            "banned", true,
                            "reason", user.getBanReason() != null ? user.getBanReason() : ""
                    ));
        }

        // Réinitialiser les tentatives en cas de succès
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        userRepository.save(user);

        String token = UUID.randomUUID().toString();

        Map<String, Object> response = new HashMap<>();
        response.put("message",   "Connexion réussie");
        response.put("userId",    user.getId());
        response.put("token",     token);
        response.put("role",      user.getRole().name());
        response.put("firstName", user.getFirstName());
        response.put("lastName",  user.getLastName());
        response.put("email",     user.getEmail());
        response.put("photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : "");

        return ResponseEntity.ok(response);
    }

    // ── GET /api/auth/me/{userId} ─────────────────────────────────
    @GetMapping("/me/{userId}")
    public ResponseEntity<?> getMe(@PathVariable Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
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

    // ── Utilitaire : extraire l'IP réelle ────────────────────────
    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}