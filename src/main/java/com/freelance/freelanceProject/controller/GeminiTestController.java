package com.freelance.freelanceProject.controller;

import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import okhttp3.RequestBody;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.TimeUnit;

/**
 * Controller temporaire pour diagnostiquer Gemini.
 * À SUPPRIMER une fois le problème résolu.
 * Appel : GET http://localhost:8081/api/gemini-debug/test
 */
@Slf4j
@RestController
@RequestMapping("/api/gemini-debug")
@CrossOrigin(origins = "*")
public class GeminiTestController {

    @Value("${gemini.api.key:}")
    private String apiKey;

    private static final String[] MODELS = {
            "gemini-2.0-flash",
            "gemini-1.5-flash",
            "gemini-1.5-flash-8b",
            "gemini-1.5-pro"
    };

    /**
     * GET /api/gemini-debug/test
     * Teste tous les modèles et retourne un rapport complet.
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testAll() {
        Map<String, Object> report = new LinkedHashMap<>();

        // 1. Vérification de la clé
        boolean keyOk = apiKey != null && apiKey.startsWith("AIza") && apiKey.length() > 20;
        report.put("apiKey_configured", keyOk);
        report.put("apiKey_preview", keyOk ? apiKey.substring(0, 8) + "..." : "INVALIDE ou VIDE");

        // 2. Test de chaque modèle
        List<Map<String, Object>> modelResults = new ArrayList<>();
        String firstWorkingModel = null;

        OkHttpClient client = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(20, TimeUnit.SECONDS)
                .build();

        for (String model : MODELS) {
            Map<String, Object> result = testModel(client, model);
            modelResults.add(result);
            if (firstWorkingModel == null && Boolean.TRUE.equals(result.get("success"))) {
                firstWorkingModel = model;
            }
        }

        report.put("models_tested", modelResults);
        report.put("first_working_model", firstWorkingModel != null ? firstWorkingModel : "AUCUN ❌");
        report.put("recommendation", firstWorkingModel != null
                ? "✅ Utilisez le modèle : " + firstWorkingModel
                : "❌ Vérifiez votre clé API sur https://aistudio.google.com/apikey");

        return ResponseEntity.ok(report);
    }

    private Map<String, Object> testModel(OkHttpClient client, String modelName) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("model", modelName);

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + modelName + ":generateContent?key=" + apiKey;

        String body = """
                {
                    "contents": [{"parts": [{"text": "Réponds juste: OK"}]}],
                    "generationConfig": {"maxOutputTokens": 10}
                }
                """;

        Request request = new Request.Builder()
                .url(url)
                .addHeader("Content-Type", "application/json")
                .post(RequestBody.create(body, MediaType.parse("application/json")))
                .build();

        long start = System.currentTimeMillis();
        try (Response response = client.newCall(request).execute()) {
            long elapsed = System.currentTimeMillis() - start;
            String responseBody = response.body() != null ? response.body().string() : "";

            result.put("http_code", response.code());
            result.put("latency_ms", elapsed);

            if (response.isSuccessful()) {
                // Extraire le texte de la réponse
                String text = extractText(responseBody);
                result.put("success", true);
                result.put("response_text", text);
            } else {
                result.put("success", false);
                // Extraire le message d'erreur
                String errorMsg = extractError(responseBody);
                result.put("error", errorMsg);

                if (response.code() == 429) {
                    result.put("hint", "Quota dépassé — attendez ou changez de clé");
                } else if (response.code() == 400) {
                    result.put("hint", "Requête invalide — vérifiez le format");
                } else if (response.code() == 401 || response.code() == 403) {
                    result.put("hint", "Clé API invalide ou permissions insuffisantes");
                } else if (response.code() == 404) {
                    result.put("hint", "Modèle non disponible dans votre région");
                }
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            result.put("hint", "Problème réseau — vérifiez la connexion internet");
        }

        return result;
    }

    private String extractText(String json) {
        try {
            // Extraction simple sans Jackson pour ce controller de debug
            int idx = json.indexOf("\"text\":");
            if (idx == -1) return "(pas de texte)";
            int start = json.indexOf("\"", idx + 7) + 1;
            int end   = json.indexOf("\"", start);
            return json.substring(start, end);
        } catch (Exception e) {
            return "(erreur parsing)";
        }
    }

    private String extractError(String json) {
        try {
            int idx = json.indexOf("\"message\":");
            if (idx == -1) return json.substring(0, Math.min(200, json.length()));
            int start = json.indexOf("\"", idx + 10) + 1;
            int end   = json.indexOf("\"", start);
            return json.substring(start, end);
        } catch (Exception e) {
            return json.substring(0, Math.min(200, json.length()));
        }
    }
}