package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // ──────────────────────────────────────────────────────────────
    //  AUTHENTIFICATION & RECHERCHE
    // ──────────────────────────────────────────────────────────────

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // ──────────────────────────────────────────────────────────────
    //  VÉRIFICATION EMAIL
    // ──────────────────────────────────────────────────────────────

    // Trouver un utilisateur par son token de vérification
    Optional<User> findByVerificationToken(String token);

    // Trouver un utilisateur non vérifié par email
    Optional<User> findByEmailAndEmailVerifiedFalse(String email);

    // Compter les utilisateurs non vérifiés
    long countByEmailVerifiedFalse();

    // ──────────────────────────────────────────────────────────────
    //  MISE À JOUR
    // ──────────────────────────────────────────────────────────────

    // Marquer l'email comme vérifié et supprimer le token
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.emailVerified = true, u.verificationToken = null, u.tokenExpiryDate = null WHERE u.id = :userId")
    int verifyEmail(@Param("userId") Long userId);

    // Mettre à jour le token de vérification
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.verificationToken = :token, u.tokenExpiryDate = :expiryDate WHERE u.id = :userId")
    int updateVerificationToken(@Param("userId") Long userId,
                                @Param("token") String token,
                                @Param("expiryDate") java.time.LocalDateTime expiryDate);

    // Supprimer les tokens expirés (pour nettoyage périodique)
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.verificationToken = null, u.tokenExpiryDate = null WHERE u.tokenExpiryDate < CURRENT_TIMESTAMP")
    int clearExpiredTokens();

    // ──────────────────────────────────────────────────────────────
    //  PHOTO PROFIL
    // ──────────────────────────────────────────────────────────────

    // Mettre à jour la photo de profil
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.photoUrl = :photoUrl WHERE u.id = :userId")
    int updatePhotoUrl(@Param("userId") Long userId, @Param("photoUrl") String photoUrl);

    // ──────────────────────────────────────────────────────────────
    //  STATISTIQUES (optionnelles)
    // ──────────────────────────────────────────────────────────────

    // Compter les utilisateurs par rôle
    long countByRole(User.Role role);

    // Trouver les utilisateurs récents (pour dashboard admin)
    @Query("SELECT u FROM User u ORDER BY u.createdAt DESC LIMIT 10")
    java.util.List<User> findRecentUsers();
}