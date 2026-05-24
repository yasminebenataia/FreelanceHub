package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.Payment;
import com.freelance.freelanceProject.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    /**
     * POST /api/payments/create-intent
     * Créer une intention de paiement (mode démo Tunisie)
     */
    @PostMapping("/create-intent")
    public ResponseEntity<?> createPaymentIntent(@RequestBody Map<String, Object> body) {
        try {
            Long contractId = Long.parseLong(body.get("contractId").toString());
            Long clientId = Long.parseLong(body.get("clientId").toString());

            Map<String, Object> result = paymentService.createPaymentIntent(contractId, clientId);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * POST /api/payments/confirm
     * Confirmer un paiement
     */
    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(@RequestBody Map<String, Object> body) {
        try {
            String paymentIntentId = body.get("paymentIntentId").toString();
            Map<String, Object> paymentDetails = (Map<String, Object>) body.getOrDefault("paymentDetails", new HashMap<>());

            Payment payment = paymentService.confirmPayment(paymentIntentId, paymentDetails);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "paymentId", payment.getId(),
                    "status", payment.getStatus(),
                    "amount", payment.getAmount(),
                    "currency", payment.getCurrency()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * GET /api/payments/receipt/{paymentId}
     * Afficher le reçu de paiement
     */
    @GetMapping("/receipt/{paymentId}")
    public ResponseEntity<String> getReceipt(@PathVariable Long paymentId) {
        String html = paymentService.generateReceiptHtml(paymentId);
        return ResponseEntity.ok()
                .header("Content-Type", "text/html; charset=UTF-8")
                .body(html);
    }

    /**
     * GET /api/payments/user/{userId}
     * Récupérer l'historique des paiements
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserPayments(@PathVariable Long userId,
                                             @RequestParam String role) {
        List<Payment> payments = paymentService.getUserPayments(userId, role);
        return ResponseEntity.ok(payments);
    }

    /**
     * GET /api/payments/contract/{contractId}
     * Récupérer les paiements d'un contrat
     */
    @GetMapping("/contract/{contractId}")
    public ResponseEntity<?> getContractPayments(@PathVariable Long contractId) {
        List<Payment> payments = paymentService.getContractPayments(contractId);
        return ResponseEntity.ok(Map.of(
                "payments", payments,
                "isPaid", paymentService.isContractPaid(contractId)
        ));
    }
}