package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.Contract;
import com.freelance.freelanceProject.entity.Notification;
import com.freelance.freelanceProject.entity.Project;
import com.freelance.freelanceProject.repository.ContractRepository;
import com.freelance.freelanceProject.repository.NotificationRepository;
import com.freelance.freelanceProject.repository.ProjectRepository;
import com.freelance.freelanceProject.service.ContractPdfService;
import com.freelance.freelanceProject.service.OtpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import com.freelance.freelanceProject.entity.User;
@Slf4j
@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ContractController {

    private final ContractRepository contractRepository;
    private final NotificationRepository notificationRepository;
    private final ProjectRepository projectRepository;
    private final ContractPdfService contractPdfService;
    private final OtpService otpService;

    private String maskEmail(String email) {
        if (email == null || email.length() < 5) return "***";
        int atIndex = email.indexOf('@');
        if (atIndex <= 1) return "***@" + email.substring(atIndex + 1);
        return email.charAt(0) + "***" + email.substring(atIndex);
    }

    // ==================== CONSULTATION ====================

    @GetMapping("/freelance/{userId}")
    public ResponseEntity<?> getFreelanceContracts(@PathVariable Long userId) {
        try {
            log.info("Fetching freelance contracts for userId: {}", userId);
            List<Contract> contracts = contractRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
            List<Map<String, Object>> result = contracts.stream()
                    .map(this::toMapSafe)
                    .toList();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching freelance contracts for userId {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du chargement des contrats: " + e.getMessage()));
        }
    }

    @GetMapping("/client/{userId}")
    public ResponseEntity<?> getClientContracts(@PathVariable Long userId) {
        try {
            log.info("Fetching client contracts for userId: {}", userId);
            List<Contract> contracts = contractRepository.findByClientIdOrderByCreatedAtDesc(userId);
            List<Map<String, Object>> result = contracts.stream()
                    .map(this::toMapSafe)
                    .toList();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching client contracts for userId {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du chargement des contrats: " + e.getMessage()));
        }
    }

    @GetMapping("/proposal/{proposalId}")
    public ResponseEntity<?> getByProposal(@PathVariable Long proposalId) {
        try {
            Optional<Contract> contractOpt = contractRepository.findByProposalId(proposalId);
            return contractOpt
                    .map(c -> ResponseEntity.ok(toMapSafe(c)))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Error fetching contract by proposalId {}: {}", proposalId, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du chargement du contrat"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getContract(@PathVariable Long id) {
        try {
            Optional<Contract> contractOpt = contractRepository.findById(id);
            return contractOpt
                    .map(c -> ResponseEntity.ok(toMapSafe(c)))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            log.error("Error fetching contract id {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du chargement du contrat"));
        }
    }

    @GetMapping("/freelance/{userId}/active")
    public ResponseEntity<?> getActiveContracts(@PathVariable Long userId) {
        try {
            List<Contract> contracts = contractRepository
                    .findByFreelanceIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE");
            List<Map<String, Object>> result = contracts.stream()
                    .map(this::toMapSafe)
                    .toList();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            log.error("Error fetching active contracts: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du chargement des contrats actifs"));
        }
    }

    @GetMapping("/freelance/{userId}/count-active")
    public ResponseEntity<?> countActiveContracts(@PathVariable Long userId) {
        try {
            long count = contractRepository.countByFreelanceIdAndStatus(userId, "ACTIVE");
            return ResponseEntity.ok(Map.of("count", count));
        } catch (Exception e) {
            log.error("Error counting active contracts: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors du comptage des contrats"));
        }
    }

    // ==================== SIGNATURE MANUSCRITE (STYLE PEINTURE) ====================

    @PostMapping("/{id}/sign-manual-freelance")
    public ResponseEntity<?> signManualByFreelance(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            HttpServletRequest httpRequest) {

        try {
            log.info("Manual signature freelance for contract {}", id);
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            String signatureBase64 = body.get("signatureData");
            if (signatureBase64 == null || signatureBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Données de signature manquantes"));
            }

            if (contract.getFreelanceSignatureData() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }

            String cleanBase64 = signatureBase64;
            if (signatureBase64.contains(",")) {
                cleanBase64 = signatureBase64.split(",")[1];
            }

            if (cleanBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Données de signature invalides"));
            }

            contract.setFreelanceSignatureData(cleanBase64);
            contract.setFreelanceSignatureAt(LocalDateTime.now());

            String clientIp = httpRequest.getRemoteAddr();
            if (clientIp == null || clientIp.isEmpty()) {
                clientIp = "0.0.0.0";
            }
            contract.setFreelanceSignIp(clientIp);

            String userAgent = httpRequest.getHeader("User-Agent");
            if (userAgent == null) {
                userAgent = "Unknown";
            }
            contract.setFreelanceSignUserAgent(userAgent);

            // ✅ CORRECTION : Vérifier si le client a signé (manuel OU électronique)
            boolean clientAlreadySigned = contract.getClientSignatureData() != null
                    || contract.getClientSignedAt() != null;

            if (clientAlreadySigned) {
                activateContract(contract, httpRequest);
            } else {
                notifyClientOfSignature(contract);
            }

            Contract updated = contractRepository.saveAndFlush(contract);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("status", updated.getStatus());
            response.put("message", updated.getStatus().equals("ACTIVE")
                    ? "Contrat signé par les 2 parties ! Projet actif."
                    : "Signature enregistrée. En attente du client.");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error signing contract {}: {}", id, e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erreur lors de la signature: " + e.getMessage());
            errorResponse.put("errorType", e.getClass().getSimpleName());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorResponse);
        }
    }

    @PostMapping("/{id}/sign-manual-client")
    public ResponseEntity<?> signManualByClient(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            HttpServletRequest httpRequest) {

        try {
            log.info("Manual signature client for contract {}", id);
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            String signatureBase64 = body.get("signatureData");
            if (signatureBase64 == null || signatureBase64.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Données de signature manquantes"));
            }

            if (contract.getClientSignatureData() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }

            String cleanBase64 = signatureBase64.contains(",")
                    ? signatureBase64.split(",")[1]
                    : signatureBase64;

            contract.setClientSignatureData(cleanBase64);
            contract.setClientSignatureAt(LocalDateTime.now());
            contract.setClientSignIp(httpRequest.getRemoteAddr());
            contract.setClientSignUserAgent(httpRequest.getHeader("User-Agent"));

            // ✅ CORRECTION : Vérifier si le freelance a signé (manuel OU électronique)
            boolean freelanceAlreadySigned = contract.getFreelanceSignatureData() != null
                    || contract.getFreelanceSignedAt() != null;

            if (freelanceAlreadySigned) {
                activateContract(contract, httpRequest);
            } else {
                notifyFreelanceOfSignature(contract);
            }

            Contract updated = contractRepository.saveAndFlush(contract);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "status", updated.getStatus(),
                    "message", updated.getStatus().equals("ACTIVE")
                            ? "Contrat signé par les 2 parties ! Projet actif."
                            : "Signature enregistrée. En attente du freelance."
            ));

        } catch (Exception e) {
            log.error("Error signing contract {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la signature: " + e.getMessage()));
        }
    }

    private void activateContract(Contract contract, HttpServletRequest request) throws Exception {
        contract.setStatus("ACTIVE");

        // ✅ CORRECTION : Utiliser la date de signature disponible (manuel ou électronique)
        if (contract.getFreelanceSignedAt() == null && contract.getFreelanceSignatureAt() != null) {
            contract.setFreelanceSignedAt(contract.getFreelanceSignatureAt());
        }
        if (contract.getClientSignedAt() == null && contract.getClientSignatureAt() != null) {
            contract.setClientSignedAt(contract.getClientSignatureAt());
        }

        ContractPdfService.ContractPdf pdf = contractPdfService.generateAndSave(contract);
        contract.setContractHash(pdf.hash());
        contract.setPdfPath(pdf.filename());

        Notification notifClient = Notification.builder()
                .user(contract.getClient())
                .message("✅ Le contrat du projet \"" + safeGetProjectTitle(contract) + "\" est signé par les 2 parties ! Le projet peut démarrer.")
                .type("SUCCESS")
                .build();
        notificationRepository.save(notifClient);

        Notification notifFreelance = Notification.builder()
                .user(contract.getFreelance())
                .message("✅ Le contrat du projet \"" + safeGetProjectTitle(contract) + "\" est signé par les 2 parties ! Le projet peut démarrer.")
                .type("SUCCESS")
                .build();
        notificationRepository.save(notifFreelance);
    }

    private void notifyClientOfSignature(Contract contract) {
        Notification notif = Notification.builder()
                .user(contract.getClient())
                .message("✍️ Le freelance " + safeGetFreelanceName(contract) +
                        " a signé manuellement le contrat du projet \"" + safeGetProjectTitle(contract) + "\". Veuillez signer pour finaliser.")
                .type("INFO")
                .build();
        notificationRepository.save(notif);
    }

    private void notifyFreelanceOfSignature(Contract contract) {
        Notification notif = Notification.builder()
                .user(contract.getFreelance())
                .message("✍️ Le client " + safeGetClientName(contract) +
                        " a signé manuellement le contrat du projet \"" + safeGetProjectTitle(contract) + "\". Veuillez signer pour finaliser.")
                .type("INFO")
                .build();
        notificationRepository.save(notif);
    }

    // ==================== SIGNATURE ÉLECTRONIQUE (OTP) ====================

    @PostMapping("/{id}/request-otp")
    public ResponseEntity<?> requestOtp(
            @PathVariable Long id,
            @RequestBody Map<String, Long> body) {

        try {
            Long userId = body.get("userId");
            if (userId == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "userId requis"));
            }

            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            boolean isFreelance = userId.equals(contract.getFreelance().getId());
            boolean isClient = userId.equals(contract.getClient().getId());

            if (!isFreelance && !isClient) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Utilisateur non autorisé"));
            }

            if (isFreelance && contract.getFreelanceSignedAt() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }
            if (isClient && contract.getClientSignedAt() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }

            // ========== MODIFIÉ : Envoyer l'OTP par email au lieu de le retourner ==========
            User user = isFreelance ? contract.getFreelance() : contract.getClient();
            String contractTitle = safeGetProjectTitle(contract);

            otpService.generateAndSendOtp(
                    String.valueOf(userId),
                    String.valueOf(id),
                    user.getEmail(),
                    user.getFirstName(),
                    contractTitle
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Un code OTP a été envoyé à votre adresse email (" + maskEmail(user.getEmail()) + ")",
                    "expiresIn", "600"
            ));
        } catch (Exception e) {
            log.error("Error requesting OTP for contract {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la demande OTP: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/sign-electronic")
    public ResponseEntity<?> signElectronic(
            @PathVariable Long id,
            @RequestBody SignElectronicRequest request,
            HttpServletRequest httpRequest) {

        try {
            if (request.userId() == null || request.otp() == null) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "userId et OTP requis"));
            }

            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            // ✅ Conversion explicite String → Long
            Long userId;
            try {
                userId = Long.valueOf(request.userId());
            } catch (NumberFormatException e) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "userId invalide"));
            }

            boolean otpValid = otpService.verifyOtp(
                    String.valueOf(userId),
                    String.valueOf(id),
                    request.otp()
            );

            if (!otpValid) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Code OTP invalide ou expiré"));
            }

            String ip = httpRequest.getRemoteAddr();
            String userAgent = httpRequest.getHeader("User-Agent");

            boolean isFreelance = userId.equals(contract.getFreelance().getId());
            boolean isClient = userId.equals(contract.getClient().getId());

            if (!isFreelance && !isClient) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Utilisateur non autorisé"));
            }

            if (isFreelance && contract.getFreelanceSignedAt() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }
            if (isClient && contract.getClientSignedAt() != null) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "Vous avez déjà signé ce contrat"));
            }

            LocalDateTime now = LocalDateTime.now();
            if (isFreelance) {
                contract.setFreelanceSignedAt(now);
                contract.setFreelanceSignIp(ip);
                contract.setFreelanceSignUserAgent(userAgent);
            } else {
                contract.setClientSignedAt(now);
                contract.setClientSignIp(ip);
                contract.setClientSignUserAgent(userAgent);
            }

            // ✅ Vérifier si les deux ont signé ET activer
            if (contract.getFreelanceSignedAt() != null && contract.getClientSignedAt() != null) {
                contract.setStatus("ACTIVE");
                try {
                    ContractPdfService.ContractPdf pdf = contractPdfService.generateAndSave(contract);
                    contract.setContractHash(pdf.hash());
                    contract.setPdfPath(pdf.filename());
                } catch (Exception pdfEx) {
                    log.error("Erreur génération PDF: {}", pdfEx.getMessage());
                    // On continue même si le PDF échoue
                }
            }

            // ✅ Sauvegarder et forcer le flush
            contract = contractRepository.saveAndFlush(contract);

            sendElectronicSignatureNotification(contract, isFreelance);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "status", contract.getStatus() != null ? contract.getStatus() : "PENDING_SIGNATURE",
                    "signedAt", now.toString(),
                    "ip", ip,
                    "hash", contract.getContractHash() != null ? contract.getContractHash() : "",
                    "message", "ACTIVE".equals(contract.getStatus())
                            ? "Contrat signé par les 2 parties ! Projet actif."
                            : "Signature enregistrée. En attente de l'autre partie."
            ));

        } catch (Exception e) {
            log.error("Error electronic signing contract {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur signature: " + (e.getMessage() != null ? e.getMessage() : "Erreur interne")));
        }
    }

    // ✅ Record modifié pour accepter String (ce que le frontend envoie)
    public record SignElectronicRequest(String userId, String otp) {}

    // ==================== PROGRESSION & COMPLETION ====================

    @PutMapping("/{id}/progress")
    public ResponseEntity<?> updateProgress(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {

        try {
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            Integer progress = body.get("completionPercentage");
            if (progress != null && progress >= 0 && progress <= 100) {
                contract.setCompletionPercentage(progress);
                contractRepository.save(contract);
            }

            return ResponseEntity.ok(Map.of("message", "Progression mise à jour", "completionPercentage", progress));
        } catch (Exception e) {
            log.error("Error updating progress: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la mise à jour"));
        }
    }

    @PostMapping("/{id}/complete-by-client")
    public ResponseEntity<?> completeByClient(@PathVariable Long id) {
        try {
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            contract.setStatus("COMPLETED");
            contract.setClientValidated(true);
            contract.setCompletedAt(LocalDate.now());
            contractRepository.save(contract);

            Project project = contract.getProject();
            if (project != null) {
                project.setStatus("TERMINE");
                projectRepository.save(project);
            }

            Notification notif = Notification.builder()
                    .user(contract.getFreelance())
                    .message("Le client a validé la clôture du projet \"" + safeGetProjectTitle(contract) + "\". Félicitations !")
                    .type("SUCCESS")
                    .build();
            notificationRepository.save(notif);

            return ResponseEntity.ok(Map.of(
                    "message", "Projet validé avec succès",
                    "contractStatus", contract.getStatus(),
                    "projectStatus", project != null ? project.getStatus() : "null"
            ));
        } catch (Exception e) {
            log.error("Error completing contract: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la validation"));
        }
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<?> requestCompletion(@PathVariable Long id) {
        try {
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            contract.setCompletedByFreelance(true);
            contractRepository.save(contract);

            Notification notif = Notification.builder()
                    .user(contract.getClient())
                    .message(safeGetFreelanceName(contract) + " a marqué le projet \"" + safeGetProjectTitle(contract) + "\" comme terminé. Merci de valider la clôture.")
                    .type("SUCCESS")
                    .build();
            notificationRepository.save(notif);

            return ResponseEntity.ok(Map.of("message", "Demande de complétion envoyée au client"));
        } catch (Exception e) {
            log.error("Error requesting completion: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la demande"));
        }
    }

    // ==================== PDF & VÉRIFICATION ====================

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> downloadContractPdf(@PathVariable Long id) {
        try {
            log.info("=== PDF Generation Started ===");
            log.info("Contract ID: {}", id);

            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));
            log.info("Contract found: {}", contract.getId());

            // Vérifier les entités liées
            if (contract.getProject() == null) {
                log.error("❌ Project is NULL for contract {}", id);
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(Map.of("error", "Données du contrat incomplètes: projet manquant"));
            }
            if (contract.getClient() == null) {
                log.error("❌ Client is NULL for contract {}", id);
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(Map.of("error", "Client manquant"));
            }
            if (contract.getFreelance() == null) {
                log.error("❌ Freelance is NULL for contract {}", id);
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(Map.of("error", "Freelance manquant"));
            }

            log.info("Generating PDF for contract {}", id);
            ContractPdfService.ContractPdf pdf = contractPdfService.generateAndSave(contract);
            log.info("PDF generated successfully: {}", pdf.filename());

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=contrat_" + id + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf.bytes());

        } catch (Exception e) {
            log.error("❌ Error generating PDF for contract {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la génération du PDF: " + e.getMessage()));
        }
    }
    @GetMapping("/{id}/verify")
    public ResponseEntity<?> verifySignatures(@PathVariable Long id) {
        try {
            Contract contract = contractRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

            // Utiliser HashMap au lieu de Map.of() pour accepter les null
            Map<String, Object> result = new HashMap<>();
            result.put("contractId", contract.getId());
            result.put("status", contract.getStatus());
            result.put("legalFramework", contract.getLegalFramework());
            result.put("jurisdiction", contract.getJurisdiction());

            // Freelance info
            Map<String, Object> freelanceMap = new HashMap<>();
            freelanceMap.put("signed", contract.getFreelanceSignedAt() != null || contract.getFreelanceSignatureData() != null);
            freelanceMap.put("date", contract.getFreelanceSignatureAt() != null ? contract.getFreelanceSignatureAt().toString() :
                    (contract.getFreelanceSignedAt() != null ? contract.getFreelanceSignedAt().toString() : null));
            freelanceMap.put("ip", contract.getFreelanceSignIp());
            freelanceMap.put("userAgent", contract.getFreelanceSignUserAgent());
            freelanceMap.put("hasManualSignature", contract.getFreelanceSignatureData() != null);
            result.put("freelance", freelanceMap);

            // Client info
            Map<String, Object> clientMap = new HashMap<>();
            clientMap.put("signed", contract.getClientSignedAt() != null || contract.getClientSignatureData() != null);
            clientMap.put("date", contract.getClientSignatureAt() != null ? contract.getClientSignatureAt().toString() :
                    (contract.getClientSignedAt() != null ? contract.getClientSignedAt().toString() : null));
            clientMap.put("ip", contract.getClientSignIp());
            clientMap.put("userAgent", contract.getClientSignUserAgent());
            clientMap.put("hasManualSignature", contract.getClientSignatureData() != null);
            result.put("client", clientMap);

            result.put("hash", contract.getContractHash());
            result.put("pdfPath", contract.getPdfPath());

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("Error verifying contract {}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la vérification"));
        }
    }

    @GetMapping("/verify-hash/{hash}")
    public ResponseEntity<?> verifyByHash(@PathVariable String hash) {
        try {
            return contractRepository.findByContractHash(hash)
                    .map(c -> ResponseEntity.ok(Map.of(
                            "valid", true,
                            "contractId", c.getId(),
                            "status", c.getStatus(),
                            "freelanceSigned", c.getFreelanceSignedAt() != null || c.getFreelanceSignatureData() != null,
                            "clientSigned", c.getClientSignedAt() != null || c.getClientSignatureData() != null
                    )))
                    .orElse(ResponseEntity.ok(Map.of("valid", false, "message", "Contrat non trouvé")));
        } catch (Exception e) {
            log.error("Error verifying hash: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la vérification"));
        }
    }

    // ==================== MÉTHODES UTILITAIRES SÛRES ====================

    private Map<String, Object> toMapSafe(Contract c) {
        try {
            return toMap(c);
        } catch (Exception e) {
            log.error("Error mapping contract {}: {}", c.getId(), e.getMessage());
            // Retourner une map minimale en cas d'erreur
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("id", c.getId());
            fallback.put("status", c.getStatus());
            fallback.put("error", "Erreur de chargement des données");
            return fallback;
        }
    }

    private Map<String, Object> toMap(Contract c) {
        Map<String, Object> map = new HashMap<>();

        // IDs de base
        map.put("id", c.getId());
        map.put("status", c.getStatus() != null ? c.getStatus() : "PENDING_SIGNATURE"); //
        map.put("price", c.getPrice());
        map.put("duration", safeString(c.getDuration()));
        map.put("startDate", safeDate(c.getStartDate()));
        map.put("endDate", safeDate(c.getEndDate()));
        map.put("terms", safeString(c.getTerms()));
        map.put("completionPercentage", c.getCompletionPercentage() != null ? c.getCompletionPercentage() : 0);
        map.put("isCompletedByFreelance", c.getCompletedByFreelance() != null ? c.getCompletedByFreelance() : false);
        map.put("isClientValidated", c.getClientValidated() != null ? c.getClientValidated() : false);
        map.put("contractHash", c.getContractHash());
        map.put("legalFramework", c.getLegalFramework());
        map.put("jurisdiction", c.getJurisdiction());
        map.put("createdAt", c.getCreatedAt() != null ? c.getCreatedAt().toString() : null);

        // Proposal - avec vérification null
        if (c.getProposal() != null) {
            map.put("proposalId", c.getProposal().getId());
        } else {
            map.put("proposalId", null);
        }

        // Project - avec vérification null
        if (c.getProject() != null) {
            map.put("projectId", c.getProject().getId());
            map.put("projectTitle", safeString(c.getProject().getTitle()));
            map.put("projectCategory", safeString(c.getProject().getCategory()));
            map.put("projectDescription", safeString(c.getProject().getDescription()));
        } else {
            map.put("projectId", null);
            map.put("projectTitle", "Projet non disponible");
            map.put("projectCategory", "");
            map.put("projectDescription", "");
        }

        // Client - avec vérification null
        if (c.getClient() != null) {
            map.put("clientId", c.getClient().getId());
            map.put("clientName", safeGetUserName(c.getClient()));
            map.put("clientEmail", safeString(c.getClient().getEmail()));
        } else {
            map.put("clientId", null);
            map.put("clientName", "Client inconnu");
            map.put("clientEmail", "");
        }

        // Freelance - avec vérification null
        if (c.getFreelance() != null) {
            map.put("freelanceId", c.getFreelance().getId());
            map.put("freelanceName", safeGetUserName(c.getFreelance()));
            map.put("freelanceEmail", safeString(c.getFreelance().getEmail()));
        } else {
            map.put("freelanceId", null);
            map.put("freelanceName", "Freelance inconnu");
            map.put("freelanceEmail", "");
        }

        // Signatures manuscrites
        map.put("freelanceSignatureData", c.getFreelanceSignatureData());
        map.put("clientSignatureData", c.getClientSignatureData());
        map.put("freelanceSignatureAt", c.getFreelanceSignatureAt() != null ? c.getFreelanceSignatureAt().toString() : null);
        map.put("clientSignatureAt", c.getClientSignatureAt() != null ? c.getClientSignatureAt().toString() : null);

        // Signatures électroniques
        map.put("freelanceSignedAt", c.getFreelanceSignedAt() != null ? c.getFreelanceSignedAt().toString() : null);
        map.put("clientSignedAt", c.getClientSignedAt() != null ? c.getClientSignedAt().toString() : null);
        map.put("freelanceSignIp", c.getFreelanceSignIp());
        map.put("clientSignIp", c.getClientSignIp());
        map.put("freelanceSignUserAgent", c.getFreelanceSignUserAgent());
        map.put("clientSignUserAgent", c.getClientSignUserAgent());

        return map;
    }

    // Helpers pour éviter NullPointerException
    private String safeString(String s) {
        return s != null ? s : "";
    }

    private String safeDate(LocalDate d) {
        return d != null ? d.toString() : "";
    }

    private String safeGetUserName(User user) {
        if (user == null) return "Inconnu";
        String firstName = user.getFirstName() != null ? user.getFirstName() : "";
        String lastName = user.getLastName() != null ? user.getLastName() : "";
        return (firstName + " " + lastName).trim();
    }

    private String safeGetProjectTitle(Contract c) {
        if (c.getProject() != null && c.getProject().getTitle() != null) {
            return c.getProject().getTitle();
        }
        return "Projet";
    }

    private String safeGetClientName(Contract c) {
        return safeGetUserName(c.getClient());
    }

    private String safeGetFreelanceName(Contract c) {
        return safeGetUserName(c.getFreelance());
    }

    private void sendElectronicSignatureNotification(Contract contract, boolean freelanceSigned) {
        try {
            String projectTitle = safeGetProjectTitle(contract);

            if (freelanceSigned) {
                Notification notif = Notification.builder()
                        .user(contract.getClient())
                        .message("Le freelance " + safeGetFreelanceName(contract) +
                                " a signé électroniquement le contrat du projet \"" + projectTitle +
                                "\" (Loi 2000-83). Veuillez signer pour finaliser.")
                        .type("INFO")
                        .build();
                notificationRepository.save(notif);
            } else {
                Notification notif = Notification.builder()
                        .user(contract.getFreelance())
                        .message("Le client " + safeGetClientName(contract) +
                                " a signé électroniquement le contrat du projet \"" + projectTitle + "\". " +
                                (contract.getStatus().equals("ACTIVE") ? "Contrat actif !" : "En attente de votre signature."))
                        .type("SUCCESS")
                        .build();
                notificationRepository.save(notif);
            }
        } catch (Exception e) {
            log.error("Error sending notification: {}", e.getMessage());
        }
    }


}