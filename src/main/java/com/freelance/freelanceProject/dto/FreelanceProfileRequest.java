package com.freelance.freelanceProject.dto;

import lombok.Data;
import java.util.List;

@Data
public class FreelanceProfileRequest {
    private Long userId;
    private List<String> skills;
    private String experienceLevel;
    private String mainDomain;
    private String availability;
    private String workMode;
    private Integer tjm;
    private List<String> projectTypes;
    private String missionDuration;
    private String bio;
}