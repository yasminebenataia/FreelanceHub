package com.freelance.freelanceProject.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "contracts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contract {

   @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;

    @OneToOne
   @JoinColumn(name = "proposal_id", nullable = false)
    private Proposal proposal;

   @ManyToOne
   @JoinColumn(name = "project_id", nullable = false)
    private Project project;

   @ManyToOne
   @JoinColumn(name = "client_id", nullable = false)
   private User client;

    @ManyToOne
   @JoinColumn(name = "freelance_id", nullable = false)
    private User freelance;

   @Column(nullable = false)
    private Double price;

    private String duration;

    @Column(name = "payment_terms", length = 255)
    private String paymentTerms;

   @Column(name = "start_date")
   private LocalDate startDate;

    @Column(name = "end_date")
   private LocalDate endDate;

   @Column(length = 30)
    private String status;

    @Column(columnDefinition = "TEXT")
   private String terms;

    private Integer completionPercentage;

    @Column(name = "completed_at")
    private LocalDate completedAt;

   @Column(name = "is_completed_by_freelance")
   private Boolean completedByFreelance;

   @Column(name = "is_client_validated")
   private Boolean clientValidated;

   // ========== SIGNATURE MANUSCRITE DIGITALE (BASE64 PNG) ==========
   @Column(name = "freelance_signature_data", columnDefinition = "LONGTEXT")
    private String freelanceSignatureData;

    @Column(name = "client_signature_data", columnDefinition = "LONGTEXT")
   private String clientSignatureData;

   @Column(name = "freelance_signature_at")
   private LocalDateTime freelanceSignatureAt;

    @Column(name = "client_signature_at")
   private LocalDateTime clientSignatureAt;

    // ========== SIGNATURE ÉLECTRONIQUE AVANCÉE ==========
   @Column(name = "freelance_signed_at")
   private LocalDateTime freelanceSignedAt;

    @Column(name = "client_signed_at")
    private LocalDateTime clientSignedAt;

    @Column(name = "freelance_sign_ip", length = 45)
   private String freelanceSignIp;

    @Column(name = "client_sign_ip", length = 45)
    private String clientSignIp;

   @Column(name = "freelance_sign_user_agent", length = 500)
   private String freelanceSignUserAgent;

  @Column(name = "client_sign_user_agent", length = 500)
    private String clientSignUserAgent;

  @Column(name = "contract_hash", length = 64)
   private String contractHash;

    @Column(name = "pdf_path", length = 255)
    private String pdfPath;

    @Column(name = "legal_framework", length = 100)
    private String legalFramework = "Loi 2000-83 (Tunisie) - Code des Obligations et Contrats";

   @Column(name = "jurisdiction", length = 100)
    private String jurisdiction = "Tribunaux de Tunis - République Tunisienne";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
       if (createdAt == null) createdAt = LocalDateTime.now();
        if (startDate == null) startDate = LocalDate.now();
        if (status == null) status = "PENDING_SIGNATURE";
        if (completionPercentage == null) completionPercentage = 0;
       if (completedByFreelance == null) completedByFreelance = false;
       if (clientValidated == null) clientValidated = false;
    }
}
