package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    // ── Champs profil (utilisés dans les contrats PDF) ───────────
    @Column(length = 20)
    private String cin;          // ex : "12345678"

    @Column(length = 30)
    private String phone;        // ex : "+216 20 123 456"

    @Column(length = 300)
    private String address;      // ex : "12 rue de la Liberté, Tunis"

    // ── Email Verification ───────────────────────────────────────
    @Builder.Default
    @Column(nullable = false)
    private boolean emailVerified = false;

    @Column(name = "email_verification_token", length = 200)
    private String emailVerificationToken;

    @Column(name = "verification_token_expiry")
    private LocalDateTime verificationTokenExpiry;

    // ── Compte Status (Admin) ────────────────────────────────────
    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AccountStatus accountStatus = AccountStatus.ACTIVE;

    @Column(name = "ban_reason", length = 500)
    private String banReason;

    // ── Fraud Detection ──────────────────────────────────────────
    @Column(name = "registration_ip", length = 100)
    private String registrationIp;

    @Builder.Default
    @Column(name = "failed_login_attempts")
    private int failedLoginAttempts = 0;

    @Column(name = "locked_until")
    private LocalDateTime lockedUntil;

    // ── Timestamps ───────────────────────────────────────────────
    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (accountStatus == null) {
            accountStatus = AccountStatus.ACTIVE;
        }
    }

    // ── Enums ────────────────────────────────────────────────────
    public enum Role {
        FREELANCE,
        CLIENT,
        ADMIN
    }

    public enum AccountStatus {
        ACTIVE,
        BANNED,
        SUSPENDED,
        PENDING_VERIFICATION
    }
}