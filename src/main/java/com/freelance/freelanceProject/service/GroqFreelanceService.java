package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.FreelanceProfile;
import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.repository.ProjectRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
    private final ObjectMapper objectMapper = new ObjectMapper();
    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public List<Long> getRecommendedFreelancerIds(Long clientId, List<FreelanceProfile> freelancers) {
        List<Project> clientProjects = projectRepository.findByClientIdOrderByCreatedAtDesc(clientId);

        String clientSpecialty = extractClientSpecialty(clientProjects);
        System.out.println("[Groq] Client specialty: " + clientSpecialty);
        System.out.println("[Groq] Total freelancers: " + freelancers.size());

        if (freelancers.isEmpty()) {
            return Collections.emptyList();
        }

        // ÉTAPE 1: Scoring local intelligent
        List<ScoredFreelancer> scored = scoreFreelancers(freelancers, clientSpecialty, clientProjects);
        scored.sort((a, b) -> Integer.compare(b.score, a.score));

        System.out.println("[Groq] Local scoring results:");
        for (ScoredFreelancer sf : scored) {
            System.out.println("  - ID:" + sf.freelancer.getId() + " | Score:" + sf.score +
                    " | Domain:" + sf.freelancer.getMainDomain() + " | Why:" + sf.reason);
        }

        List<ScoredFreelancer> topLocal = scored.stream().limit(5).collect(Collectors.toList());

        // Si pas de clé API ou pas de projets, retourner le scoring local
        if (apiKey == null || apiKey.isEmpty() || clientProjects == null || clientProjects.isEmpty()) {
            System.out.println("[Groq] Using local scoring only");
            return topLocal.stream().limit(3).map(sf -> sf.freelancer.getId()).collect(Collectors.toList());
        }

        // ÉTAPE 2: Demander à l'IA de valider le ranking local
        try {
            String projectsInfo = clientProjects.stream()
                    .limit(3)
                    .map(p -> String.format("- %s | Cat:%s | Budget:%s DT",
                            p.getTitle(), p.getCategory(), p.getBudget()))
                    .collect(Collectors.joining("\n"));

            StringBuilder candidatesText = new StringBuilder();
            for (ScoredFreelancer sf : topLocal) {
                FreelanceProfile f = sf.freelancer;
                String skills = f.getSkills() != null ? String.join(", ", f.getSkills()) : "";
                candidatesText.append(String.format(
                        "ID:%d | %s %s | Domain:%s | Skills:%s | Rate:%s DT/j | Exp:%s | SystemScore:%d\n",
                        f.getId(),
                        f.getUser().getFirstName(),
                        f.getUser().getLastName(),
                        f.getMainDomain() != null ? f.getMainDomain() : "N/A",
                        skills.length() > 40 ? skills.substring(0, 40) : skills,
                        f.getTjm() != null ? f.getTjm() : "N/A",
                        f.getExperienceLevel() != null ? f.getExperienceLevel() : "N/A",
                        sf.score
                ));
            }

            String prompt = String.format("""
                You are an expert freelance matcher. Rank these candidates for the client.
                
                CLIENT PROJECTS:
                %s
                
                CLIENT SPECIALTY: %s
                
                CANDIDATES:
                %s
                
                Return ONLY a JSON array of the 3 best IDs in order: [id1, id2, id3]
                You may reorder based on your analysis. ONLY use IDs from the list.
                
                JSON:
                """, projectsInfo, clientSpecialty, candidatesText.toString());

            String requestBody = String.format("""
                {
                  "model": "llama-3.3-70b-versatile",
                  "messages": [{"role": "user", "content": %s}],
                  "max_tokens": 30,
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
            System.out.println("[Groq] Status: " + response.statusCode());

            if (response.statusCode() != 200) {
                System.out.println("[Groq] API error, using local scoring");
                return getLocalResults(topLocal);
            }

            List<Long> aiIds = parseIds(response.body(), topLocal);

            if (aiIds.isEmpty()) {
                System.out.println("[Groq] AI parse failed, using local scoring");
                return getLocalResults(topLocal);
            }

            System.out.println("[Groq] AI recommended: " + aiIds);
            return aiIds;

        } catch (Exception e) {
            System.err.println("[Groq] Exception: " + e.getMessage());
            return getLocalResults(topLocal);
        }
    }

    private List<Long> getLocalResults(List<ScoredFreelancer> topLocal) {
        return topLocal.stream()
                .limit(3)
                .map(sf -> sf.freelancer.getId())
                .collect(Collectors.toList());
    }

    // ========== SCORING LOCAL ==========

    private static class ScoredFreelancer {
        FreelanceProfile freelancer;
        int score;
        String reason;

        ScoredFreelancer(FreelanceProfile f, int s, String r) {
            this.freelancer = f;
            this.score = s;
            this.reason = r;
        }
    }

    private List<ScoredFreelancer> scoreFreelancers(List<FreelanceProfile> freelancers,
                                                    String clientSpecialty,
                                                    List<Project> projects) {
        List<ScoredFreelancer> result = new ArrayList<>();
        Set<String> projectKeywords = extractProjectKeywords(projects);

        for (FreelanceProfile f : freelancers) {
            int score = 0;
            List<String> reasons = new ArrayList<>();

            // 1. Domain match (0-40 points)
            boolean domainMatch = false;
            if (clientSpecialty != null && f.getMainDomain() != null) {
                String cs = clientSpecialty.toLowerCase();
                String dm = f.getMainDomain().toLowerCase();

                if (cs.equals(dm)) {
                    score += 40;
                    reasons.add("Perfect domain match");
                    domainMatch = true;
                } else if (cs.contains(dm) || dm.contains(cs)) {
                    score += 25;
                    reasons.add("Partial domain match");
                    domainMatch = true;
                }
            }

            // 2. Skills match avec projets (0-50 points) - PLUS IMPORTANT si domaine différent
            if (f.getSkills() != null && !projectKeywords.isEmpty()) {
                Set<String> fs = f.getSkills().stream()
                        .map(String::toLowerCase)
                        .collect(Collectors.toSet());

                int matches = 0;
                for (String kw : projectKeywords) {
                    for (String skill : fs) {
                        if (skill.contains(kw) || kw.contains(skill)) {
                            matches++;
                            break;
                        }
                    }
                }

                // Si pas de match domaine, les skills comptent double
                int multiplier = domainMatch ? 1 : 2;
                int skillScore = Math.min(matches * 10 * multiplier, 50);
                score += skillScore;
                if (skillScore > 0) {
                    reasons.add("Skills match: " + matches + (domainMatch ? "" : " (domain mismatch bonus)"));
                }
            }

            // 3. Experience level (0-10 points)
            String exp = f.getExperienceLevel();
            if ("Expert".equalsIgnoreCase(exp) || "Senior".equalsIgnoreCase(exp)) {
                score += 10;
                reasons.add("Senior");
            } else if ("Intermediaire".equalsIgnoreCase(exp) || "Intermédiaire".equalsIgnoreCase(exp)) {
                score += 7;
                reasons.add("Mid-level");
            } else if ("Junior".equalsIgnoreCase(exp)) {
                score += 4;
                reasons.add("Junior");
            }

            result.add(new ScoredFreelancer(f, score, String.join(", ", reasons)));
        }

        return result;
    }

    private Set<String> extractProjectKeywords(List<Project> projects) {
        Set<String> keywords = new HashSet<>();
        if (projects == null) return keywords;

        for (Project p : projects) {
            String text = (p.getTitle() + " " + (p.getDescription() != null ? p.getDescription() : "")
                    + " " + p.getCategory()).toLowerCase();

            String[] techs = {"java", "python", "javascript", "react", "angular", "vue", "spring",
                    "spring boot", "node", "nodejs", "php", "laravel", "symfony", "django", "flask",
                    "android", "ios", "swift", "kotlin", "flutter", "dart", "docker", "kubernetes",
                    "aws", "azure", "gcp", "devops", "ci/cd", "jenkins", "git", "github", "sql",
                    "mysql", "postgresql", "mongodb", "redis", "elasticsearch", "kafka", "rabbitmq",
                    "tensorflow", "pytorch", "scikit", "pandas", "numpy", "machine learning",
                    "deep learning", "data", "analytics", "powerbi", "tableau", "excel", "r",
                    "figma", "sketch", "adobe xd", "photoshop", "illustrator", "ui", "ux", "ui/ux",
                    "html", "css", "sass", "less", "bootstrap", "tailwind", "jquery", "typescript",
                    "nextjs", "nuxt", "gatsby", "wordpress", "shopify", "magento", "seo", "api",
                    "rest", "graphql", "websocket", "microservices", "architecture", "agile", "scrum"};

            for (String tech : techs) {
                if (text.contains(tech)) keywords.add(tech);
            }

            if (p.getCategory() != null) {
                keywords.add(p.getCategory().toLowerCase());
            }
        }

        return keywords;
    }

    private String extractClientSpecialty(List<Project> projects) {
        if (projects == null || projects.isEmpty()) return null;

        Map<String, Long> categoryCount = projects.stream()
                .filter(p -> p.getCategory() != null && !p.getCategory().trim().isEmpty())
                .collect(Collectors.groupingBy(
                        Project::getCategory,
                        Collectors.counting()
                ));

        return categoryCount.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(null);
    }

    /**
     * Parse les IDs - gère les nombres ET les strings
     */
    private List<Long> parseIds(String responseBody, List<ScoredFreelancer> validCandidates) {
        Set<Long> validIds = validCandidates.stream()
                .map(sf -> sf.freelancer.getId())
                .collect(Collectors.toSet());

        List<Long> result = new ArrayList<>();

        try {
            JsonNode root = objectMapper.readTree(responseBody);
            String content = root.path("choices").get(0)
                    .path("message").path("content").asText("");

            System.out.println("[Groq] Raw content: " + content);

            // Nettoyer
            content = content.replace("```json", "").replace("```", "").trim();

            // Extraire le tableau
            int start = content.indexOf('[');
            int end = content.lastIndexOf(']');

            if (start == -1 || end == -1 || end <= start) {
                System.out.println("[Groq] No array brackets found");
                return Collections.emptyList();
            }

            String arrayStr = content.substring(start, end + 1);
            System.out.println("[Groq] Array string: " + arrayStr);

            JsonNode array = objectMapper.readTree(arrayStr);

            for (JsonNode node : array) {
                long id = -1;

                if (node.isNumber()) {
                    id = node.asLong();
                } else if (node.isTextual()) {
                    // Gérer les strings comme "1", "2", "3"
                    String text = node.asText().trim();
                    try {
                        id = Long.parseLong(text);
                    } catch (NumberFormatException e) {
                        System.out.println("[Groq] Cannot parse string ID: " + text);
                        continue;
                    }
                }

                if (id > 0 && validIds.contains(id) && !result.contains(id)) {
                    result.add(id);
                } else if (id > 0) {
                    System.out.println("[Groq] Skipping invalid/duplicate ID: " + id);
                }
            }

        } catch (Exception e) {
            System.err.println("[Groq] Parse error: " + e.getMessage());
            e.printStackTrace();
        }

        return result.stream().limit(3).collect(Collectors.toList());
    }

    private String escapeJson(String text) {
        if (text == null) return "\"\"";
        StringBuilder sb = new StringBuilder();
        sb.append('"');
        for (char c : text.toCharArray()) {
            switch (c) {
                case '"', '\\' -> sb.append('\\').append(c);
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }
}