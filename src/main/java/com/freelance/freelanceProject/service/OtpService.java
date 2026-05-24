package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.OtpToken;
import com.freelance.freelanceProject.repository.OtpTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final Random random = new SecureRandom();
    private final EmailService emailService;
    private final OtpTokenRepository otpTokenRepository;

    @Transactional
    public String generateAndSendOtp(String userId, String contractId, String email, String firstName, String contractTitle) {
        // ✅ Supprimer les anciens OTP pour ce user/contract (void, pas de return)
        otpTokenRepository.deleteByUserIdAndContractId(Long.valueOf(userId), Long.valueOf(contractId));

        String otp = String.format("%06d", random.nextInt(999999));

        OtpToken token = OtpToken.builder()
                .userId(Long.valueOf(userId))
                .contractId(Long.valueOf(contractId))
                .otpCode(otp)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .used(false)
                .build();

        otpTokenRepository.save(token);

        try {
            emailService.sendOtpEmail(email, firstName, otp, contractTitle, 10);
            log.info("📧 OTP envoyé par email à {} pour contrat {}", email, contractId);
        } catch (Exception e) {
            log.error("❌ Erreur envoi email OTP à {}: {}", email, e.getMessage());
            throw new RuntimeException("Impossible d'envoyer l'email OTP. Vérifiez votre configuration email.");
        }

        return otp;
    }

    @Transactional
    public boolean verifyOtp(String userId, String contractId, String otp) {
        var tokenOpt = otpTokenRepository.findByUserIdAndContractIdAndOtpCodeAndUsedFalseAndExpiresAtAfter(
                Long.valueOf(userId),
                Long.valueOf(contractId),
                otp,
                LocalDateTime.now()
        );

        if (tokenOpt.isPresent()) {
            OtpToken token = tokenOpt.get();
            token.setUsed(true);
            otpTokenRepository.save(token);
            log.info("✅ OTP validé pour user {} contrat {}", userId, contractId);
            return true;
        }

        log.warn("❌ OTP invalide ou expiré pour user {} contrat {}", userId, contractId);
        return false;
    }

    // ✅ Nettoyage automatique des OTP expirés (toutes les heures)
    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void cleanupExpiredTokens() {
        int deleted = otpTokenRepository.deleteExpiredOrUsed(LocalDateTime.now());
        log.info("🧹 Nettoyage OTP: {} tokens supprimés", deleted);
    }
}