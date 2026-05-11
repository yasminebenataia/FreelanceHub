package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "milestones")
public class Milestone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "contract_id", nullable = false)
    private Contract contract;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Double amount;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "order_index")
    private Integer orderIndex;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // ── Constructeurs ──────────────────────────────────────────
    public Milestone() {}

    public Milestone(Contract contract, String title, String description,
                     Double amount, LocalDate dueDate, Integer orderIndex) {
        this.contract    = contract;
        this.title       = title;
        this.description = description;
        this.amount      = amount;
        this.dueDate     = dueDate;
        this.orderIndex  = orderIndex;
    }

    // ── Builder statique ───────────────────────────────────────
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private Contract      contract;
        private String        title;
        private String        description;
        private Double        amount;
        private LocalDate     dueDate;
        private String        status;
        private Integer       orderIndex;

        public Builder contract(Contract v)    { this.contract    = v; return this; }
        public Builder title(String v)         { this.title       = v; return this; }
        public Builder description(String v)   { this.description = v; return this; }
        public Builder amount(Double v)        { this.amount      = v; return this; }
        public Builder dueDate(LocalDate v)    { this.dueDate     = v; return this; }
        public Builder status(String v)        { this.status      = v; return this; }
        public Builder orderIndex(Integer v)   { this.orderIndex  = v; return this; }

        public Milestone build() {
            Milestone m    = new Milestone();
            m.contract     = this.contract;
            m.title        = this.title;
            m.description  = this.description;
            m.amount       = this.amount;
            m.dueDate      = this.dueDate;
            m.status       = this.status;
            m.orderIndex   = this.orderIndex;
            return m;
        }
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (status    == null) status    = "PENDING";
    }

    // ── Getters & Setters ──────────────────────────────────────
    public Long getId()                        { return id; }
    public void setId(Long v)                  { this.id = v; }

    public Contract getContract()              { return contract; }
    public void setContract(Contract v)        { this.contract = v; }

    public String getTitle()                   { return title; }
    public void setTitle(String v)             { this.title = v; }

    public String getDescription()             { return description; }
    public void setDescription(String v)       { this.description = v; }

    public Double getAmount()                  { return amount; }
    public void setAmount(Double v)            { this.amount = v; }

    public LocalDate getDueDate()              { return dueDate; }
    public void setDueDate(LocalDate v)        { this.dueDate = v; }

    public String getStatus()                  { return status; }
    public void setStatus(String v)            { this.status = v; }

    public Integer getOrderIndex()             { return orderIndex; }
    public void setOrderIndex(Integer v)       { this.orderIndex = v; }

    public LocalDateTime getCompletedAt()      { return completedAt; }
    public void setCompletedAt(LocalDateTime v){ this.completedAt = v; }

    public LocalDateTime getCreatedAt()        { return createdAt; }
    public void setCreatedAt(LocalDateTime v)  { this.createdAt = v; }
}