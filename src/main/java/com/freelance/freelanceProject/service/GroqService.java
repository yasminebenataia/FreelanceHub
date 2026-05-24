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
public class GroqService {

    @Value("${groq.api.key}")
    private String apiKey;

    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GroqService() {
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
            String response = callGroq(prompt);
            log.info("Groq response received");
            return cleanResponse(response);
        } catch (Exception e) {
            log.error("Groq error: {}", e.getMessage());
            return getDefaultAdvice();
        }
    }

    public List<String> getProactiveTips(String context) {
        try {
            String prompt = buildTipsPrompt(context);
            String response = callGroq(prompt);
            return parseTips(response);
        } catch (Exception e) {
            log.error("Groq tips error: {}", e.getMessage());
            return getDefaultTips();
        }
    }

    public List<Long> getRecommendedProjectIds(FreelanceProfile profile, List<Project> projects) {
        try {
            String prompt = buildProjectPrompt(profile, projects);
            String response = callGroq(prompt);
            return parseIds(response);
        } catch (Exception e) {
            log.error("Groq projects error: {}", e.getMessage());
            return getDefaultProjectIds(projects);
        }
    }

    private String callGroq(String prompt) throws IOException {
        String url = "https://api.groq.com/openai/v1/chat/completions";

        String jsonBody = String.format("""
            {
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": "%s"}],
                "max_tokens": 500,
                "temperature": 0.7
            }
            """, escapeJson(prompt));

        Request request = new Request.Builder()
                .url(url)
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .post(RequestBody.create(jsonBody, MediaType.parse("application/json")))
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            String responseBody = response.body() != null ? response.body().string() : "";

            if (!response.isSuccessful()) {
                log.error("Groq API error: {} - {}", response.code(), responseBody);
                return getDefaultAdvice();
            }

            return extractContent(responseBody);
        }
    }

    private String extractContent(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            return root.path("choices").get(0).path("message").path("content").asText();
        } catch (Exception e) {
            return getDefaultAdvice();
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
                "4. **Délivrez un travail de qualité** : Les bonnes évaluations attirent plus de clients";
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