package com.freelance.freelanceProject.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ProjectDTO {
    private Long      clientId;
    private String    title;
    private String    category;
    private Double    budget;
    private LocalDate deadline;
    private String    duration;
    private String    description;
    private String    status;
}