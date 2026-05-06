package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.repository.ClientProfileRepository;
import com.freelance.freelanceProject.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroqFreelanceService {

    @Value("${groq.api.key}")
    private String apiKey;

    private final ProjectRepository projectRepository;
    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public List<Long> getRecommendedFreelancerIds(Long clientId, List<FreelanceProfile> freelancers) {
        try {
            // Projets ouverts du client
            var clientProjects = projectRepository.findByClientIdOrderByCreatedAtDesc(clientId);
            String projectsInfo = clientProjects.stream()
                    .map(p -> String.format("Projet: %s | Catégorie: %s | Description: %s",
                            p.getTitle(), p.getCategory(),
                            p.getDescription() != null ? p.getDescription().substring(0, Math.min(80, p.getDescription().length())) : ""))
                    .collect(Collectors.joining("\n"));

            // Liste des freelances
            StringBuilder freelancersText = new StringBuilder();
            for (FreelanceProfile f : freelancers) {
                String skills = f.getSkills() != null ? String.join(", ", f.getSkills()) : "";
                freelancersText.append(String.format(
                        "ID:%d | %s %s | Domaine:%s | Compétences:%s | Niveau:%s | TJM:%s DT\n",
                        f.getId(),
                        f.getUser().getFirstName(),
                        f.getUser().getLastName(),
                        f.getMainDomain() != null ? f.getMainDomain() : "",
                        skills,
                        f.getExperienceLevel() != null ? f.getExperienceLevel() : "",
                        f.getTjm() != null ? f.getTjm() : "—"
                ));
            }

            String prompt = String.format("""
                Tu es un système de recommandation de freelances pour un client.
                
                Projets du client :
                %s
                
                Freelances disponibles :
                %s
                
                Retourne UNIQUEMENT un tableau JSON des IDs de profils freelance les plus adaptés,
                triés par pertinence décroissante. Maximum 3 freelances.
                Format exact : [1, 3, 2]
                Ne retourne rien d'autre.
                """, projectsInfo, freelancersText);

            String requestBody = String.format("""
                {
                  "model": "llama3-8b-8192",
                  "messages": [{"role": "user", "content": %s}],
                  "max_tokens": 50,
                  "temperature": 0.2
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
            return parseIds(response.body());

        } catch (Exception e) {
            System.out.println("❌ GroqFreelance error: " + e.getMessage());
            return Collections.emptyList();
        }
    }

    private List<Long> parseIds(String responseBody) {
        try {
            int start   = responseBody.indexOf("\"content\":\"") + 11;
            int end     = responseBody.indexOf("\"", start);
            String content = responseBody.substring(start, end);
            content = content.replaceAll("[^0-9,\\[\\]]", "")
                    .replaceAll("\\[|\\]", "");
            List<Long> ids = new ArrayList<>();
            for (String part : content.split(",")) {
                if (!part.isBlank()) ids.add(Long.parseLong(part.trim()));
            }
            return ids;
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private String escapeJson(String text) {
        return "\"" + text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t") + "\"";
    }
}