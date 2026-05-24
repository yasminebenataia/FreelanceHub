package com.freelance.freelanceProject.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String currentPassword;   // pour vérifier avant changer le mot de passe
    private String newPassword;       // optionnel
}