package com.freelance.freelanceProject.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;

@Service
public class CvParserService {

    private static final List<String> KNOWN_SKILLS = List.of(
            "Java", "Spring Boot", "Spring", "Python", "Django", "Flask",
            "JavaScript", "TypeScript", "React", "Angular", "Vue", "Node.js",
            "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes",
            "AWS", "Azure", "GCP", "Linux", "Git", "Figma", "Terraform",
            "Ansible", "Jenkins", "CI/CD", "GraphQL", "REST", "Kafka",
            "Elasticsearch", "Hibernate", "Maven", "Gradle", "PHP", "Laravel",
            "C#", ".NET", "Swift", "Kotlin", "Flutter", "React Native",
            "Pandas", "TensorFlow", "PyTorch", "Scikit-learn", "R",
            "Hadoop", "Spark", "Power BI", "Tableau", "Selenium", "JUnit"
    );

    public List<String> extractSkillsFromPdf(MultipartFile file) {
        try (PDDocument doc = PDDocument.load(file.getBytes())) {  // ✅ Changé : Loader.loadPDF -> PDDocument.load
            String text = new PDFTextStripper().getText(doc);
            return matchSkills(text);
        } catch (IOException e) {
            throw new RuntimeException("Erreur lecture PDF : " + e.getMessage());
        }
    }

    private List<String> matchSkills(String text) {
        Set<String> found = new LinkedHashSet<>();
        String lowerText = text.toLowerCase();
        for (String skill : KNOWN_SKILLS) {
            if (lowerText.contains(skill.toLowerCase())) {
                found.add(skill);
            }
        }
        return new ArrayList<>(found);
    }
}