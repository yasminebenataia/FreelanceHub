package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.OtpToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OtpTokenRepository extends JpaRepository<OtpToken, Long> {

    Optional<OtpToken> findByUserIdAndContractIdAndOtpCodeAndUsedFalseAndExpiresAtAfter(
            Long userId, Long contractId, String otpCode, LocalDateTime now);

    // ✅ Spring Data JPA génère automatiquement cette méthode (return void)
    void deleteByUserIdAndContractId(Long userId, Long contractId);

    @Modifying
    @Transactional
    @Query("DELETE FROM OtpToken o WHERE o.expiresAt < :now OR o.used = true")
    int deleteExpiredOrUsed(LocalDateTime now);
}