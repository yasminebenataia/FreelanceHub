package com.freelance.freelanceProject.dto;

public class ClientProfileDTO {

    private Long   userId;
    private String companyName;
    private String companyType;
    private String teamSize;
    private String talentType;
    private String budget;
    private String urgency;
    private String description;

    // ── Constructeurs ──────────────────────────────────────────
    public ClientProfileDTO() {}

    public ClientProfileDTO(Long userId, String companyName, String companyType,
                            String teamSize, String talentType, String budget,
                            String urgency, String description) {
        this.userId      = userId;
        this.companyName = companyName;
        this.companyType = companyType;
        this.teamSize    = teamSize;
        this.talentType  = talentType;
        this.budget      = budget;
        this.urgency     = urgency;
        this.description = description;
    }

    // ── Getters & Setters ──────────────────────────────────────
    public Long getUserId()              { return userId; }
    public void setUserId(Long v)        { this.userId = v; }

    public String getCompanyName()       { return companyName; }
    public void setCompanyName(String v) { this.companyName = v; }

    public String getCompanyType()       { return companyType; }
    public void setCompanyType(String v) { this.companyType = v; }

    public String getTeamSize()          { return teamSize; }
    public void setTeamSize(String v)    { this.teamSize = v; }

    public String getTalentType()        { return talentType; }
    public void setTalentType(String v)  { this.talentType = v; }

    public String getBudget()            { return budget; }
    public void setBudget(String v)      { this.budget = v; }

    public String getUrgency()           { return urgency; }
    public void setUrgency(String v)     { this.urgency = v; }

    public String getDescription()       { return description; }
    public void setDescription(String v) { this.description = v; }
}