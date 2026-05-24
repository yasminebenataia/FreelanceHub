package com.freelance.freelanceProject.dto;

import lombok.Data;

@Data
public class ProposalDTO {
    private Long   projectId;
    private Long   freelanceId;
    private Double price;
    private String message;
}