package com.freelance.freelanceProject.dto;

import lombok.Data;
import java.util.List;

@Data
public class CvAnalysisResponse {
    private List<String> skills;
    private String rawText;
}