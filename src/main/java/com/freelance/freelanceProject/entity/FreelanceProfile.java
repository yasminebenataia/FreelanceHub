package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "freelance_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FreelanceProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ElementCollection
    @CollectionTable(name = "freelance_skills", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "skill")
    private List<String> skills;

    private String experienceLevel;
    private String mainDomain;
    private String availability;
    private String workMode;
    private Integer tjm;

    @ElementCollection
    @CollectionTable(name = "freelance_project_types", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "project_type")
    private List<String> projectTypes;

    private String missionDuration;

    @Column(columnDefinition = "TEXT")
    private String bio;

    private Boolean verified;

    @Column(name = "availability_status")
    private String availabilityStatus;

    @Column(name = "max_concurrent_projects")
    private Integer maxConcurrentProjects;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (verified == null) verified = false;
        if (availabilityStatus == null) availabilityStatus = "AVAILABLE";
        if (maxConcurrentProjects == null) maxConcurrentProjects = 3;
    }
}