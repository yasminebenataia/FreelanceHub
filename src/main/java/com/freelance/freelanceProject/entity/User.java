package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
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

    // ========== CHAMPS POUR CONTRAT LÉGAL TUNISIEN ==========

    /** Numéro CIN (Carte d'Identité Nationale) */
    @Column(name = "cin", length = 20)
    private String cin;

    /** Numéro de téléphone */
    @Column(name = "phone", length = 20)
    private String phone;

    /** Adresse complète */
    @Column(name = "address", length = 255)
    private String address;

    /** Matricule fiscal (pour freelance) */
    @Column(name = "matricule_fiscal", length = 50)
    private String matriculeFiscal;

    /** Statut juridique (Auto-entrepreneur, Patente, etc.) */
    @Column(name = "legal_status", length = 50)
    private String legalStatus;

    // ==========================================================

    // ✅ VÉRIFICATION EMAIL
    @Column(name = "email_verified", nullable = false)
    @Builder.Default
    private boolean emailVerified = false;

    @Column(name = "verification_token", length = 100)
    private String verificationToken;

    @Column(name = "token_expiry_date")
    private LocalDateTime tokenExpiryDate;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (!emailVerified) {
            emailVerified = false;
        }
    }

    public enum Role {
        FREELANCE, CLIENT, ADMIN
    }
}