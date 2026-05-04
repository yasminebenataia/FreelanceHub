package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.dto.UpdateProfileRequest;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // ✅ Chemin corrigé — là où tes images sont réellement stockées
    private static final String UPLOAD_DIR =
            System.getProperty("user.dir")
                    + File.separator + "src"
                    + File.separator + "main"
                    + File.separator + "resources"
                    + File.separator + "static"
                    + File.separator + "uploads"
                    + File.separator;

    public Map<String, Object> getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        return Map.of(
                "id",        user.getId(),
                "firstName", user.getFirstName(),
                "lastName",  user.getLastName(),
                "email",     user.getEmail(),
                "role",      user.getRole().name(),
                "photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : ""
        );
    }

    public Map<String, Object> updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!user.getEmail().equals(req.getEmail())) {
            if (userRepository.existsByEmail(req.getEmail())) {
                throw new RuntimeException("Cet email est déjà utilisé");
            }
            user.setEmail(req.getEmail());
        }

        if (req.getFirstName() != null && !req.getFirstName().isBlank())
            user.setFirstName(req.getFirstName());

        if (req.getLastName() != null && !req.getLastName().isBlank())
            user.setLastName(req.getLastName());

        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            if (req.getCurrentPassword() == null ||
                    !passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
                throw new RuntimeException("Mot de passe actuel incorrect");
            }
            if (req.getNewPassword().length() < 6) {
                throw new RuntimeException("Le nouveau mot de passe doit faire au moins 6 caractères");
            }
            user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        }

        userRepository.save(user);

        return Map.of(
                "id",        user.getId(),
                "firstName", user.getFirstName(),
                "lastName",  user.getLastName(),
                "email",     user.getEmail(),
                "role",      user.getRole().name(),
                "photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : ""
        );
    }

    public String uploadPhoto(Long userId, MultipartFile file) throws IOException {

        File uploadDir = new File(UPLOAD_DIR);
        if (!uploadDir.exists()) uploadDir.mkdirs();

        System.out.println("📁 UPLOAD_DIR = " + UPLOAD_DIR);

        String ext      = getExtension(file.getOriginalFilename());
        String fileName = "user_" + userId + "_" + UUID.randomUUID() + "." + ext;
        Path   filePath = Paths.get(UPLOAD_DIR + fileName);

        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        System.out.println("✅ Fichier sauvegardé : " + filePath.toAbsolutePath());

        String photoUrl = "/uploads/" + fileName;

        // ✅ Update direct en base
        int updated = userRepository.updatePhotoUrl(userId, photoUrl);
        System.out.println("✅ BDD mise à jour : " + updated + " ligne(s)");

        return photoUrl;
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}