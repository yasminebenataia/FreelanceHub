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
        String token = jwtService.generateToken(user.getEmail());
        return Map.of("id", user.getId(), "token", token, "email", user.getEmail());
    }

    // ✅ AJOUTE CETTE MÉTHODE
    public Map<String, Object> login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }

        String token = jwtService.generateToken(user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token",     token);
        response.put("userId",    user.getId());
        response.put("role",      user.getRole().name());
        response.put("firstName", user.getFirstName());
        response.put("lastName",  user.getLastName());
        response.put("email",     user.getEmail());
        // ✅ photoUrl inclus dans la réponse login
        response.put("photoUrl",  user.getPhotoUrl() != null ? user.getPhotoUrl() : "");

        return response;
    }
}