package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.entity.FreelanceProfile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.*;
import java.util.*;

@Service
public class GroqService {

    @Value("${groq.api.key}")
    private String apiKey;

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public List<Long> getRecommendedProjectIds(FreelanceProfile profile, List<Project> projects) {
        try {
            // Construire le prompt
            StringBuilder projectsText = new StringBuilder();
            for (Project p : projects) {
                projectsText.append(String.format(
                        "ID:%d | %s | Catégorie:%s | Budget:%s DT | Description:%s\n",
                        p.getId(), p.getTitle(), p.getCategory(),
                        p.getBudget(),
                        p.getDescription() != null ? p.getDescription().substring(0, Math.min(100, p.getDescription().length())) : ""
                ));
            }

            String skills = profile.getSkills() != null ? String.join(", ", profile.getSkills()) : "";
            String domain = profile.getMainDomain() != null ? profile.getMainDomain() : "";

            String prompt = String.format("""
                Tu es un système de recommandation de projets freelance.
                
                Profil du freelance :
                - Compétences : %s
                - Domaine principal : %s
                - Niveau : %s
                - Disponibilité : %s
                
                Projets disponibles :
                %s
                
                Retourne UNIQUEMENT une liste JSON des IDs des projets les plus adaptés à ce freelance, 
                triés par pertinence décroissante. Maximum 5 projets.
                Format exact : [1, 3, 5]
                Ne retourne rien d'autre que ce tableau JSON.
                """,
                    skills, domain,
                    profile.getExperienceLevel() != null ? profile.getExperienceLevel() : "Non précisé",
                    profile.getAvailability() != null ? profile.getAvailability() : "Non précisé",
                    projectsText
            );

            // Appel API Groq
            String requestBody = String.format("""
                {
                  "model": "llama3-8b-8192",
                  "messages": [{"role": "user", "content": %s}],
                  "max_tokens": 100,
                  "temperature": 0.3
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

            // Parser la réponse
            return parseIds(response.body());

        } catch (Exception e) {
            System.out.println("❌ Groq error: " + e.getMessage());
            return Collections.emptyList();
        }
    }

    private List<Long> parseIds(String responseBody) {
        try {
            // Extraire le contenu du message
            int contentStart = responseBody.indexOf("\"content\":\"") + 11;
            int contentEnd   = responseBody.indexOf("\"", contentStart);
            String content   = responseBody.substring(contentStart, contentEnd);

            // Extraire les IDs du tableau JSON
            content = content.replaceAll("\\s", "");
            content = content.replaceAll("[^0-9,\\[\\]]", "");
            content = content.replaceAll("\\[", "").replaceAll("\\]", "");

            List<Long> ids = new ArrayList<>();
            for (String part : content.split(",")) {
                if (!part.isBlank()) {
                    ids.add(Long.parseLong(part.trim()));
                }
            }
            return ids;
        } catch (Exception e) {
            System.out.println("❌ Parse error: " + e.getMessage());
            return Collections.emptyList();
        }
    }

    private String escapeJson(String text) {
        return "\"" + text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t")
                + "\"";
    }
}