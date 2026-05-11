package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "client_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "company_name", length = 150)
    private String companyName;

    @Column(name = "company_type", length = 80)
    private String companyType;

    @Column(name = "team_size", length = 30)
    private String teamSize;

    @Column(name = "talent_type", length = 80)
    private String talentType;

    @Column(name = "budget", length = 50)
    private String budget;

    @Column(name = "urgency", length = 50)
    private String urgency;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}