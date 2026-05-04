package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "client_profiles")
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
        this.createdAt = LocalDateTime.now();
    }

    // ── Constructeurs ──────────────────────────────────────────
    public ClientProfile() {}

    public ClientProfile(User user, String companyName, String companyType,
                         String teamSize, String talentType, String budget,
                         String urgency, String description) {
        this.user        = user;
        this.companyName = companyName;
        this.companyType = companyType;
        this.teamSize    = teamSize;
        this.talentType  = talentType;
        this.budget      = budget;
        this.urgency     = urgency;
        this.description = description;
    }

    // ── Getters & Setters ──────────────────────────────────────
    public Long getId()                        { return id; }
    public void setId(Long id)                 { this.id = id; }

    public User getUser()                      { return user; }
    public void setUser(User user)             { this.user = user; }

    public String getCompanyName()             { return companyName; }
    public void setCompanyName(String v)       { this.companyName = v; }

    public String getCompanyType()             { return companyType; }
    public void setCompanyType(String v)       { this.companyType = v; }

    public String getTeamSize()                { return teamSize; }
    public void setTeamSize(String v)          { this.teamSize = v; }

    public String getTalentType()              { return talentType; }
    public void setTalentType(String v)        { this.talentType = v; }

    public String getBudget()                  { return budget; }
    public void setBudget(String v)            { this.budget = v; }

    public String getUrgency()                 { return urgency; }
    public void setUrgency(String v)           { this.urgency = v; }

    public String getDescription()             { return description; }
    public void setDescription(String v)       { this.description = v; }

    public LocalDateTime getCreatedAt()        { return createdAt; }
    public void setCreatedAt(LocalDateTime v)  { this.createdAt = v; }
}