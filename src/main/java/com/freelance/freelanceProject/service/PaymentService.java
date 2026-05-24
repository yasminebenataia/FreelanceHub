package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ContractRepository contractRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    // Liste des numéros de carte "valides" pour la démo
    private static final List<String> DEMO_CARDS = List.of(
            "4242424242424242",  // Visa
            "5555555555554444",  // Mastercard
            "378282246310005",   // American Express
            "6011111111111117"   // Diner's Club / Carte tunisienne
    );

    // Banques tunisiennes pour le mode "virement"
    private static final List<Map<String, String>> TUNISIAN_BANKS = List.of(
            Map.of("code", "01", "name", "BIAT", "logo", "🏦"),
            Map.of("code", "02", "name", "STB", "logo", "🏛️"),
            Map.of("code", "03", "name", "ATB", "logo", "🏢"),
            Map.of("code", "04", "name", "BH", "logo", "🏦"),
            Map.of("code", "05", "name", "UIB", "logo", "🏛️"),
            Map.of("code", "06", "name", "ZITOUNA", "logo", "🕌")
    );

    /**
     * Créer une intention de paiement (mode démo Tunisie)
     */
    @Transactional
    public Map<String, Object> createPaymentIntent(Long contractId, Long clientId) {

        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new RuntimeException("Contrat non trouvé"));

        User client = userRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Client non trouvé"));

        // Vérifier si un paiement réussi existe déjà
        List<Payment> existingPayments = paymentRepository.findByContractId(contractId);
        boolean alreadyPaid = existingPayments.stream()
                .anyMatch(p -> "SUCCEEDED".equals(p.getStatus()));

        if (alreadyPaid) {
            throw new RuntimeException("Ce contrat a déjà été payé");
        }

        // Générer un ID de transaction réaliste
        String transactionId = "TRX_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 8);

        // Créer le paiement
        Payment payment = Payment.builder()
                .stripePaymentIntentId(transactionId)
                .contract(contract)
                .client(client)
                .freelance(contract.getFreelance())
                .amount(contract.getPrice())
                .currency("TND")
                .status("PENDING")
                .description("Paiement pour: " + contract.getProject().getTitle())
                .build();

        paymentRepository.save(payment);

        // Retourner une réponse réaliste
        Map<String, Object> response = new HashMap<>();
        response.put("clientSecret", "demo_" + transactionId);
        response.put("paymentIntentId", transactionId);
        response.put("amount", contract.getPrice());
        response.put("currency", "TND");
        response.put("demo", true);
        response.put("banks", TUNISIAN_BANKS);

        log.info("💰 [DEMO] Intention de paiement créée pour le contrat {}: {}", contractId, transactionId);

        return response;
    }

    /**
     * Confirmer un paiement (simulation)
     */
    @Transactional
    public Payment confirmPayment(String paymentIntentId, Map<String, Object> paymentDetails) {
        Payment payment = paymentRepository.findByStripePaymentIntentId(paymentIntentId)
                .orElseThrow(() -> new RuntimeException("Paiement non trouvé: " + paymentIntentId));

        if ("SUCCEEDED".equals(payment.getStatus())) {
            log.info("Paiement déjà confirmé: {}", paymentIntentId);
            return payment;
        }

        // Extraire les détails du paiement
        String cardLast4 = (String) paymentDetails.getOrDefault("cardLast4", "4242");
        String cardBrand = (String) paymentDetails.getOrDefault("cardBrand", "Visa");
        String bankCode = (String) paymentDetails.getOrDefault("bankCode", "01");

        // Trouver la banque tunisienne
        Map<String, String> bank = TUNISIAN_BANKS.stream()
                .filter(b -> b.get("code").equals(bankCode))
                .findFirst()
                .orElse(TUNISIAN_BANKS.get(0));

        payment.setStatus("SUCCEEDED");
        payment.setPaidAt(LocalDateTime.now());
        payment.setPaymentMethod(cardBrand + " •••• " + cardLast4);
        payment.setReceiptUrl(generateReceiptUrl(payment));
        paymentRepository.save(payment);

        // Notifier le freelance
        String freelanceName = payment.getFreelance().getFirstName() + " " + payment.getFreelance().getLastName();
        String clientName = payment.getClient().getFirstName() + " " + payment.getClient().getLastName();

        Notification notifFreelance = Notification.builder()
                .user(payment.getFreelance())
                .message(String.format("💰 Paiement de %.2f TND reçu de %s pour le projet \"%s\" via %s",
                        payment.getAmount(),
                        clientName,
                        payment.getContract().getProject().getTitle(),
                        bank.get("name") + " " + bank.get("logo")))
                .type("SUCCESS")
                .build();
        notificationRepository.save(notifFreelance);

        // Notifier le client
        Notification notifClient = Notification.builder()
                .user(payment.getClient())
                .message(String.format("✅ Paiement de %.2f TND effectué avec succès pour le projet \"%s\" via %s",
                        payment.getAmount(),
                        payment.getContract().getProject().getTitle(),
                        bank.get("name") + " " + bank.get("logo")))
                .type("SUCCESS")
                .build();
        notificationRepository.save(notifClient);

        log.info("✅ [DEMO] Paiement confirmé pour {}: {} TND via {}",
                paymentIntentId, payment.getAmount(), bank.get("name"));

        return payment;
    }

    /**
     * Générer une URL de reçu réaliste
     */
    private String generateReceiptUrl(Payment payment) {
        return "/api/payments/receipt/" + payment.getId();
    }

    /**
     * Générer un reçu PDF (HTML)
     */
    public String generateReceiptHtml(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Paiement non trouvé"));

        Contract contract = payment.getContract();
        String dateStr = payment.getPaidAt() != null ?
                payment.getPaidAt().toLocalDate().toString() :
                LocalDateTime.now().toLocalDate().toString();

        return String.format("""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Reçu de paiement - FreelanceHub Tunisie</title>
                <style>
                    body { font-family: 'Arial', sans-serif; padding: 40px; }
                    .receipt {
                        max-width: 800px;
                        margin: 0 auto;
                        border: 1px solid #ddd;
                        border-radius: 10px;
                        padding: 30px;
                        box-shadow: 0 0 10px rgba(0,0,0,0.1);
                    }
                    .header { text-align: center; border-bottom: 2px solid #d4af37; padding-bottom: 20px; margin-bottom: 20px; }
                    .logo { font-size: 28px; font-weight: bold; color: #1a365d; }
                    .logo span { color: #d4af37; }
                    .title { font-size: 18px; color: #666; margin-top: 5px; }
                    .info-row { display: flex; margin-bottom: 10px; }
                    .info-label { width: 150px; font-weight: bold; color: #555; }
                    .info-value { flex: 1; }
                    .amount { font-size: 24px; color: #d4af37; font-weight: bold; text-align: center; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
                    .success { color: #10b981; }
                </style>
            </head>
            <body>
                <div class="receipt">
                    <div class="header">
                        <div class="logo">Freelance<span>Hub</span></div>
                        <div class="title">Reçu de paiement - Tunisie</div>
                    </div>
                    
                    <div class="info-row">
                        <div class="info-label">N° Transaction:</div>
                        <div class="info-value">%s</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Date:</div>
                        <div class="info-value">%s</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Client:</div>
                        <div class="info-value">%s %s</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Freelance:</div>
                        <div class="info-value">%s %s</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Projet:</div>
                        <div class="info-value">%s</div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">Moyen de paiement:</div>
                        <div class="info-value">%s</div>
                    </div>
                    
                    <div class="amount">
                        Montant: %.2f TND
                    </div>
                    
                    <div class="success" style="text-align:center">
                        ✓ Paiement confirmé
                    </div>
                    
                    <div class="footer">
                        <p>FreelanceHub Tunisie - www.freelancehub.tn</p>
                        <p>Ce reçu est généré automatiquement et fait foi.</p>
                        <p>Rue du Lac, Les Berges du Lac, Tunis</p>
                    </div>
                </div>
            </body>
            </html>
            """,
                payment.getStripePaymentIntentId(),
                dateStr,
                payment.getClient().getFirstName(), payment.getClient().getLastName(),
                payment.getFreelance().getFirstName(), payment.getFreelance().getLastName(),
                contract.getProject().getTitle(),
                payment.getPaymentMethod() != null ? payment.getPaymentMethod() : "Carte bancaire",
                payment.getAmount()
        );
    }

    /**
     * Récupérer l'historique des paiements
     */
    public List<Payment> getUserPayments(Long userId, String role) {
        if ("CLIENT".equals(role)) {
            return paymentRepository.findByClientIdOrderByCreatedAtDesc(userId);
        } else {
            return paymentRepository.findByFreelanceIdOrderByCreatedAtDesc(userId);
        }
    }

    /**
     * Récupérer les paiements d'un contrat
     */
    public List<Payment> getContractPayments(Long contractId) {
        return paymentRepository.findByContractId(contractId);
    }

    /**
     * Vérifier si un contrat a été payé
     */
    public boolean isContractPaid(Long contractId) {
        return paymentRepository.findByContractId(contractId).stream()
                .anyMatch(p -> "SUCCEEDED".equals(p.getStatus()));
    }
}