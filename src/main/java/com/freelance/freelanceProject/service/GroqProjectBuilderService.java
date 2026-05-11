package com.freelance.freelanceProject.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashMap;
import java.util.Map;

@Service
public class GroqProjectBuilderService {

    @Value("${groq.api.key:}")
    private String apiKey;

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Map<String, String> generateProject(String projectType, String description,
                                               String budget, String deadline, String level) {

        Map<String, String> result = new HashMap<>();

        // Vérifier que la clé API est configurée
        if (apiKey == null || apiKey.isEmpty()) {
            result.put("error", "Clé API Groq non configurée");
            result.put("fullDescription", "Configuration API manquante");
            return result;
        }

        String prompt = String.format("""
            Tu es un assistant expert en création de projets freelance.
            
            Informations du projet :
            - Type de projet : %s
            - Description initiale : %s
            - Budget : %s DT
            - Deadline : %s
            - Niveau requis : %s
            
            Génère un projet structuré avec les champs suivants au format JSON UNIQUEMENT :
            {
              "title": "titre accrocheur du projet",
              "fullDescription": "description détaillée en 3-5 lignes",
              "technologies": "tech1, tech2, tech3",
              "duration": "X semaines",
              "requiredSkills": "skill1, skill2, skill3"
            }
            
            Ne mets aucun autre texte avant ou après le JSON.
            """, projectType, description, budget, deadline, level);

        try {
            String requestBody = String.format("""
                {
                  "model": "llama-3.3-70b-versatile",
                  "messages": [{"role": "user", "content": %s}],
                  "max_tokens": 600,
                  "temperature": 0.7
                }
                """, escapeJson(prompt));

            System.out.println("📤 Envoi requête à Groq...");

            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            System.out.println("📡 Statut Groq: " + response.statusCode());
            System.out.println("📄 Réponse brute: " + response.body());

            if (response.statusCode() != 200) {
                result.put("error", "Erreur API Groq: " + response.statusCode());
                result.put("fullDescription", "Service temporairement indisponible");
                return result;
            }

            return parseGroqResponse(response.body());

        } catch (Exception e) {
            e.printStackTrace();
            result.put("error", "Erreur de connexion: " + e.getMessage());
            result.put("fullDescription", "Impossible de contacter le service IA");
            return result;
        }
    }

    private Map<String, String> parseGroqResponse(String responseBody) {
        Map<String, String> result = new HashMap<>();

        // Valeurs par défaut
        result.put("title", "Projet");
        result.put("fullDescription", "Description non disponible");
        result.put("technologies", "");
        result.put("duration", "À définir");
        result.put("requiredSkills", "");

        try {
            // Parser la réponse Groq
            JsonNode root = objectMapper.readTree(responseBody);

            // Extraire le contenu du message
            String content = root
                    .path("choices")
                    .get(0)
                    .path("message")
                    .path("content")
                    .asText("");

            System.out.println("📝 Contenu extrait: " + content);

            if (content != null && !content.isEmpty()) {
                // Nettoyer le contenu (enlever les backticks et markdown)
                content = content.trim();
                if (content.startsWith("```json")) {
                    content = content.substring(7);
                }
                if (content.startsWith("```")) {
                    content = content.substring(3);
                }
                if (content.endsWith("```")) {
                    content = content.substring(0, content.length() - 3);
                }
                content = content.trim();

                // Parser le JSON interne
                JsonNode innerJson = objectMapper.readTree(content);

                // Extraire les champs
                if (innerJson.has("title")) {
                    result.put("title", innerJson.get("title").asText());
                }
                if (innerJson.has("fullDescription")) {
                    result.put("fullDescription", innerJson.get("fullDescription").asText());
                }
                if (innerJson.has("technologies")) {
                    result.put("technologies", innerJson.get("technologies").asText());
                }
                if (innerJson.has("duration")) {
                    result.put("duration", innerJson.get("duration").asText());
                }
                if (innerJson.has("requiredSkills")) {
                    result.put("requiredSkills", innerJson.get("requiredSkills").asText());
                }
            }

            // Valeurs par défaut si certains champs sont vides
            if (result.get("fullDescription") == null || result.get("fullDescription").isEmpty()) {
                result.put("fullDescription", "Projet à définir avec le freelance");
            }
            if (result.get("title") == null || result.get("title").isEmpty()) {
                result.put("title", "Projet " + System.currentTimeMillis());
            }

            System.out.println("✅ Projet parsé - Titre: " + result.get("title"));

        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("❌ Erreur parsing: " + e.getMessage());
            result.put("error", "Erreur de parsing: " + e.getMessage());
        }

        return result;
    }

    private String escapeJson(String text) {
        if (text == null) return "\"\"";
        return "\"" + text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t") + "\"";
    }
}