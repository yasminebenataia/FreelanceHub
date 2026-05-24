package com.freelance.freelanceProject.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProjectDTO {

    // Required for creation
    private Long      clientId;
    private String    title;
    private String    category;

    // Optional fields
    private BigDecimal budget;
    private LocalDate  deadline;
    private String     duration;
    private String     description;
    private String     status;
}