package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "contract_id", nullable = false)
    private Contract contract;

    @ManyToOne
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @ManyToOne
    @JoinColumn(name = "freelance_id", nullable = false)
    private User freelance;

    @Column(nullable = false)
    private Integer rating;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // ── Constructeurs ──────────────────────────────────────────
    public Review() {}

    public Review(Contract contract, User reviewer, User freelance,
                  Integer rating, String comment) {
        this.contract  = contract;
        this.reviewer  = reviewer;
        this.freelance = freelance;
        this.rating    = rating;
        this.comment   = comment;
    }

    // ── Builder statique ───────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Contract contract;
        private User     reviewer;
        private User     freelance;
        private Integer  rating;
        private String   comment;

        public Builder contract(Contract v)  { this.contract  = v; return this; }
        public Builder reviewer(User v)      { this.reviewer  = v; return this; }
        public Builder freelance(User v)     { this.freelance = v; return this; }
        public Builder rating(Integer v)     { this.rating    = v; return this; }
        public Builder comment(String v)     { this.comment   = v; return this; }

        public Review build() {
            Review r    = new Review();
            r.contract  = this.contract;
            r.reviewer  = this.reviewer;
            r.freelance = this.freelance;
            r.rating    = this.rating;
            r.comment   = this.comment;
            return r;
        }
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    // ── Getters & Setters ──────────────────────────────────────
    public Long getId()                       { return id; }
    public void setId(Long v)                 { this.id = v; }

    public Contract getContract()             { return contract; }
    public void setContract(Contract v)       { this.contract = v; }

    public User getReviewer()                 { return reviewer; }
    public void setReviewer(User v)           { this.reviewer = v; }

    public User getFreelance()                { return freelance; }
    public void setFreelance(User v)          { this.freelance = v; }

    public Integer getRating()                { return rating; }
    public void setRating(Integer v)          { this.rating = v; }

    public String getComment()                { return comment; }
    public void setComment(String v)          { this.comment = v; }

    public LocalDateTime getCreatedAt()       { return createdAt; }
    public void setCreatedAt(LocalDateTime v) { this.createdAt = v; }
}