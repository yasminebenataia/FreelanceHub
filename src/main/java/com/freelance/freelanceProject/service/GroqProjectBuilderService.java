package com.freelance.freelanceProject.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.*;
import java.util.Map;

@Service
public class GroqProjectBuilderService {

    @Value("${groq.api.key}")
    private String apiKey;

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public Map<String, String> generateProject(String projectType, String description,
                                               String budget, String deadline, String level) {
        String prompt = String.format("""
            Tu es un assistant pour générer des projets freelance.
            
            Informations client :
            - Type de projet : %s
            - Description : %s
            - Budget : %s DT
            - Deadline : %s
            - Niveau freelance requis : %s
            
            Génère un projet structuré avec :
            1. Titre professionnel
            2. Description détaillée (3-5 lignes)
            3. Technologies recommandées (virgule)
            4. Durée estimée (en semaines)
            5. Compétences requises (virgule)
            
            Format de réponse (JSON strict) :
            {"title":"...","fullDescription":"...","technologies":"...","duration":"...","requiredSkills":"..."}
            """, projectType, description, budget, deadline, level);

        try {
            String requestBody = String.format("""
                {
                  "model": "llama3-8b-8192",
                  "messages": [{"role": "user", "content": %s}],
                  "max_tokens": 300,
                  "temperature": 0.5
                }
                """, escapeJson(prompt));

            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            return parseResponse(response.body());

        } catch (Exception e) {
            return Map.of("error", e.getMessage());
        }
    }

    private Map<String, String> parseResponse(String responseBody) {
        try {
            int start = responseBody.indexOf("{");
            int end = responseBody.lastIndexOf("}") + 1;
            String json = responseBody.substring(start, end);

            Map<String, String> result = new java.util.HashMap<>();
            result.put("title", extractJsonValue(json, "title"));
            result.put("fullDescription", extractJsonValue(json, "fullDescription"));
            result.put("technologies", extractJsonValue(json, "technologies"));
            result.put("duration", extractJsonValue(json, "duration"));
            result.put("requiredSkills", extractJsonValue(json, "requiredSkills"));
            return result;
        } catch (Exception e) {
            return Map.of("error", "Parsing error");
        }
    }

    private String extractJsonValue(String json, String key) {
        String search = "\"" + key + "\":\"";
        int start = json.indexOf(search) + search.length();
        int end = json.indexOf("\"", start);
        if (start < search.length() || end < start) return "";
        return json.substring(start, end).replace("\\\"", "\"");
    }

    private String escapeJson(String text) {
        return "\"" + text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n") + "\"";
    }
}