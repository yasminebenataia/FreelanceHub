package com.freelance.freelanceProject.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendVerificationEmail(String to, String token, String firstName) {
        String verificationLink = "http://localhost:5173/verify-email?token=" + token;

        String message = String.format("""
            Bonjour %s,
            
            Merci de vous être inscrit sur FreelanceHub !
            
            Veuillez cliquer sur le lien ci-dessous pour vérifier votre adresse email :
            
            %s
            
            Ce lien expirera dans 24 heures.
            
            Si vous n'avez pas créé de compte, ignorez cet email.
            
            Cordialement,
            L'équipe FreelanceHub
            """, firstName, verificationLink);

        SimpleMailMessage email = new SimpleMailMessage();
        email.setFrom(fromEmail);
        email.setTo(to);
        email.setSubject("🔐 Vérifiez votre email - FreelanceHub");
        email.setText(message);

        mailSender.send(email);
    }

    // ========== NOUVEAU : Envoi OTP pour signature électronique ==========
    public void sendOtpEmail(String to, String firstName, String otp, String contractTitle, int expiresInMinutes) {
        String message = String.format("""
            Bonjour %s,
            
            Vous avez demandé à signer électroniquement un contrat sur FreelanceHub.
            
            📋 Projet : %s
            
            🔐 Votre code de vérification OTP : %s
            
            ⏳ Ce code expire dans %d minutes.
            
            Si vous n'avez pas demandé cette signature, ignorez cet email.
            
            Cordialement,
            L'équipe FreelanceHub
            """, firstName, contractTitle, otp, expiresInMinutes);

        SimpleMailMessage email = new SimpleMailMessage();
        email.setFrom(fromEmail);
        email.setTo(to);
        email.setSubject("🔐 Code de signature - FreelanceHub");
        email.setText(message);

        mailSender.send(email);
    }
}