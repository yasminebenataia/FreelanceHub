package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    // ── Email verification ──────────────────────────────────────
    Optional<User> findByEmailVerificationToken(String token);

    // ── Photo update ────────────────────────────────────────────
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.photoUrl = :photoUrl WHERE u.id = :userId")
    int updatePhotoUrl(@Param("userId") Long userId, @Param("photoUrl") String photoUrl);

    // ── Fraud detection : compter les inscriptions par IP ───────
    @Query("SELECT COUNT(u) FROM User u WHERE u.registrationIp = :ip AND u.createdAt >= :since")
    long countRecentRegistrationsByIp(@Param("ip") String ip, @Param("since") LocalDateTime since);

    // ── Admin : lister les utilisateurs par rôle ────────────────
    List<User> findByRole(User.Role role);

    // ── Admin : lister par statut ───────────────────────────────
    List<User> findByAccountStatus(User.AccountStatus status);

    // ── Admin : recherche par nom ou email ───────────────────────
    @Query("SELECT u FROM User u WHERE LOWER(u.firstName) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :q, '%')) " +
            "OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<User> searchUsers(@Param("q") String query);

    // ── Admin : compter par rôle ─────────────────────────────────
    long countByRole(User.Role role);

    // ── Admin : compter les nouveaux utilisateurs depuis une date ─
    long countByCreatedAtAfter(LocalDateTime since);

    // ── Admin : IPs suspectes (plusieurs comptes depuis une même IP) ─
    @Query("SELECT u.registrationIp, COUNT(u) as cnt FROM User u " +
            "GROUP BY u.registrationIp HAVING COUNT(u) >= :threshold ORDER BY cnt DESC")
    List<Object[]> findSuspiciousIps(@Param("threshold") long threshold);
}