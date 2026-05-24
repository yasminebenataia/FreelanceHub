package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.dto.RegisterRequest;
import com.freelance.freelanceProject.entity.User;
import com.freelance.freelanceProject.repository.UserRepository;
import com.freelance.freelanceProject.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public Map<String, Object> register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }
        User user = User.builder()
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(User.Role.valueOf(req.getRole()))
                .build();
        user = userRepository.save(user);

        // ✅ Correction : passer les 3 paramètres (email, userId, role)
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getId(),
                user.getRole().name()
        );

        return Map.of(
                "id", user.getId(),
                "token", token,
                "email", user.getEmail(),
                "firstName", user.getFirstName(),
                "lastName", user.getLastName(),
                "role", user.getRole().name()
        );
    }

    public Map<String, Object> login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }

        // ✅ Correction : passer les 3 paramètres
        String token = jwtService.generateToken(
                user.getEmail(),
                user.getId(),
                user.getRole().name()
        );

        Map<String, Object> response = new HashMap<>();
        response.put("token",     token);
        response.put("userId",    user.getId());
        response.put("role",      user.getRole().name());
        response.put("firstName", user.getFirstName());
        response.put("lastName",  user.getLastName());
        response.put("email",     user.getEmail());
        response.put("photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : "");

        return response;
    }
}