package com.freelance.freelanceProject.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.Project;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
public class GeminiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash-lite:generateContent}")
    private String apiUrl;

    // Liste des modèles de fallback
    private static final String[] FALLBACK_MODELS = {
            "gemini-2.5-flash-lite",
            "gemini-2.5-flash",
            "gemini-2.0-flash-lite",
            "gemini-1.5-flash",
            "gemini-1.0-pro"
    };

    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GeminiService() {
        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(60, TimeUnit.SECONDS)
                .readTimeout(60, TimeUnit.SECONDS)
                .writeTimeout(60, TimeUnit.SECONDS)
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public String getAdvice(Long userId, String question, String context) {
        try {
            String prompt = buildAdvicePrompt(context, question);
            String response = callGeminiWithFallback(prompt);
            if (response != null && !response.contains("Erreur")) {
                return cleanResponse(response);
            }
            return getDefaultAdvice();
        } catch (Exception e) {
            log.error("Gemini error: {}", e.getMessage());
            return getDefaultAdvice();
        }
    }

    public List<String> getProactiveTips(String context) {
        try {
            String prompt = buildTipsPrompt(context);
            String response = callGeminiWithFallback(prompt);
            if (response != null && !response.contains("Erreur")) {
                return parseTips(response);
            }
            return getDefaultTips();
        } catch (Exception e) {
            log.error("Gemini tips error: {}", e.getMessage());
            return getDefaultTips();
        }
    }

    public List<Long> getRecommendedProjectIds(FreelanceProfile profile, List<Project> projects) {
        try {
            String prompt = buildProjectPrompt(profile, projects);
            String response = callGeminiWithFallback(prompt);
            if (response != null && !response.contains("Erreur")) {
                return parseIds(response);
            }
            return getDefaultProjectIds(projects);
        } catch (Exception e) {
            log.error("Gemini projects error: {}", e.getMessage());
            return getDefaultProjectIds(projects);
        }
    }

    /**
     * Appelle Gemini avec fallback sur plusieurs modèles
     */
    private String callGeminiWithFallback(String prompt) {
        // Essayer d'abord l'URL configurée
        String response = callGemini(apiUrl, prompt);
        if (response != null) {
            return response;
        }

        // Essayer les modèles de fallback
        for (String model : FALLBACK_MODELS) {
            String url = "https://generativelanguage.googleapis.com/v1/models/" + model + ":generateContent?key=" + apiKey;
            log.info("Trying fallback model: {}", model);
            response = callGemini(url, prompt);
            if (response != null) {
                log.info("✅ Fallback model {} works!", model);
                return response;
            }
        }

        return null;
    }

    /**
     * Appelle l'API Gemini avec une URL spécifique
     */
    private String callGemini(String url, String prompt) {
        try {
            String jsonBody = String.format("""
                {
                    "contents": [{
                        "parts": [{"text": "%s"}]
                    }],
                    "generationConfig": {
                        "temperature": 0.7,
                        "maxOutputTokens": 500,
                        "topP": 0.95
                    }
                }
                """, escapeJson(prompt));

            Request request = new Request.Builder()
                    .url(url)
                    .post(RequestBody.create(jsonBody, MediaType.parse("application/json")))
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                String responseBody = response.body() != null ? response.body().string() : "";

                if (response.isSuccessful()) {
                    return extractTextFromResponse(responseBody);
                } else {
                    log.warn("Gemini API error for URL {}: {} - {}", url, response.code(), responseBody);
                    return null;
                }
            }
        } catch (Exception e) {
            log.warn("Exception calling Gemini: {}", e.getMessage());
            return null;
        }
    }

    private String extractTextFromResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);

            if (root.has("error")) {
                String error = root.get("error").get("message").asText();
                log.error("Gemini error: {}", error);
                return null;
            }

            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && candidates.size() > 0) {
                JsonNode content = candidates.get(0).path("content");
                JsonNode parts = content.path("parts");
                if (parts.isArray() && parts.size() > 0) {
                    String text = parts.get(0).path("text").asText();
                    if (text != null && !text.isEmpty()) {
                        return text;
                    }
                }
            }
            return null;
        } catch (Exception e) {
            log.error("Error parsing response: {}", e.getMessage());
            return null;
        }
    }

    private String escapeJson(String text) {
        if (text == null) return "";
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    private String cleanResponse(String response) {
        if (response == null) return getDefaultAdvice();
        return response.trim();
    }

    private String getDefaultAdvice() {
        return "💡 Voici quelques conseils généraux pour réussir en freelance :\n\n" +
                "1. **Complétez votre profil** : Ajoutez toutes vos compétences\n" +
                "2. **Postulez régulièrement** : Plus vous postulez, plus vous avez de chances\n" +
                "3. **Communiquez clairement** : Répondez rapidement aux messages\n" +
                "4. **Délivrez un travail de qualité** : Les bonnes évaluations attirent plus de clients\n\n" +
                "Connectez-vous à un modèle Gemini fonctionnel pour des conseils personnalisés.";
    }

    private List<String> getDefaultTips() {
        return Arrays.asList(
                "💡 Complétez votre profil avec toutes vos compétences",
                "🚀 Postulez régulièrement à des projets dans votre domaine",
                "⭐ Maintenez une excellente communication avec vos clients"
        );
    }

    private List<Long> getDefaultProjectIds(List<Project> projects) {
        if (projects == null || projects.isEmpty()) return Collections.emptyList();
        List<Long> ids = new ArrayList<>();
        for (int i = 0; i < Math.min(5, projects.size()); i++) {
            ids.add(projects.get(i).getId());
        }
        return ids;
    }

    private String buildAdvicePrompt(String context, String question) {
        return String.format("""
            Tu es un coach freelance. Réponds en français, de manière concise (3-5 phrases).
            
            Contexte: %s
            
            Question: %s
            
            Réponse:
            """, context, question);
    }

    private String buildTipsPrompt(String context) {
        return String.format("""
            Donne 3 conseils courts pour ce freelance (une ligne par conseil):
            
            %s
            """, context);
    }

    private String buildProjectPrompt(FreelanceProfile profile, List<Project> projects) {
        StringBuilder sb = new StringBuilder();
        sb.append("Compétences: ").append(profile.getSkills()).append("\n");
        sb.append("Projets disponibles:\n");
        for (Project p : projects.stream().limit(10).toList()) {
            sb.append("- ID:").append(p.getId()).append(" | ").append(p.getTitle()).append("\n");
        }
        sb.append("\nRetourne uniquement les IDs des 3 projets les plus adaptés, format JSON: [1,2,3]");
        return sb.toString();
    }

    private List<Long> parseIds(String response) {
        try {
            String cleaned = response.replaceAll("[^0-9,\\[\\]]", "").replaceAll("\\[|\\]", "");
            List<Long> ids = new ArrayList<>();
            for (String part : cleaned.split(",")) {
                if (!part.isBlank()) ids.add(Long.parseLong(part.trim()));
            }
            return ids;
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private List<String> parseTips(String response) {
        if (response == null || response.isBlank()) return getDefaultTips();
        List<String> tips = new ArrayList<>();
        for (String line : response.split("\\n")) {
            String cleaned = line.trim().replaceAll("^[\\d\\-\\.\\s]+", "");
            if (!cleaned.isBlank() && cleaned.length() > 5 && tips.size() < 3) {
                tips.add(cleaned);
            }
        }
        return tips.isEmpty() ? getDefaultTips() : tips;
    }
}