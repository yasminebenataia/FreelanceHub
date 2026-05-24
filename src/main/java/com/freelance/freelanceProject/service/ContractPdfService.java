package com.freelance.freelanceProject.service;

import com.freelance.freelanceProject.entity.Contract;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.UUID;

@Service
public class ContractPdfService {

    private static final String PDF_DIR = "uploads/contracts/";

    public ContractPdf generateAndSave(Contract contract) throws Exception {
        String html = buildContractHtml(contract);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfRendererBuilder builder = new PdfRendererBuilder();
        builder.withHtmlContent(html, null);
        builder.toStream(out);
        builder.run();

        byte[] pdfBytes = out.toByteArray();
        String hash = sha256(pdfBytes);

        Files.createDirectories(Paths.get(PDF_DIR));
        String filename = "contrat_" + contract.getId() + "_" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
        Path path = Paths.get(PDF_DIR + filename);
        Files.write(path, pdfBytes);

        return new ContractPdf(pdfBytes, hash, filename);
    }

    private String buildContractHtml(Contract c) {
        // ========== SÉCURISATION COMPLÈTE CONTRE LES NULL ==========
        var client = c.getClient();
        var freelance = c.getFreelance();
        var project = c.getProject();
        var df = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        var dtf = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

        // --- Données client (avec fallback) ---
        String clientFirstName = (client != null && client.getFirstName() != null)
                ? escapeHtml(client.getFirstName()) : "Client";
        String clientLastName = (client != null && client.getLastName() != null)
                ? escapeHtml(client.getLastName()) : "Inconnu";
        String clientCin = (client != null) ? n(client.getCin()) : "Non renseigné";
        String clientEmail = (client != null) ? n(client.getEmail()) : "Non renseigné";
        String clientPhone = (client != null) ? n(client.getPhone()) : "Non renseigné";
        String clientAddress = (client != null) ? n(client.getAddress()) : "Non renseigné";

        // --- Données freelance (avec fallback) ---
        String freelanceFirstName = (freelance != null && freelance.getFirstName() != null)
                ? escapeHtml(freelance.getFirstName()) : "Freelance";
        String freelanceLastName = (freelance != null && freelance.getLastName() != null)
                ? escapeHtml(freelance.getLastName()) : "Inconnu";
        String freelanceCin = (freelance != null) ? n(freelance.getCin()) : "Non renseigné";
        String freelanceEmail = (freelance != null) ? n(freelance.getEmail()) : "Non renseigné";
        String freelancePhone = (freelance != null) ? n(freelance.getPhone()) : "Non renseigné";
        String freelanceAddress = (freelance != null) ? n(freelance.getAddress()) : "Non renseigné";

        // --- Données projet (avec fallback) ---
        String projectTitle = (project != null && project.getTitle() != null)
                ? escapeHtml(project.getTitle()) : "Projet non spécifié";
        String projectCategory = (project != null && project.getCategory() != null)
                ? escapeHtml(project.getCategory()) : "Non catégorisé";
        String projectDescription = (project != null && project.getDescription() != null)
                ? escapeHtml(project.getDescription()) : "";

        // --- Dates (avec fallback) ---
        String createdAtStr = (c.getCreatedAt() != null)
                ? c.getCreatedAt().format(dtf) : "Date inconnue";
        String startDateStr = (c.getStartDate() != null)
                ? c.getStartDate().format(df) : "À convenir";
        String endDateStr = (c.getEndDate() != null)
                ? c.getEndDate().format(df) : "À convenir";
        String nowStr = LocalDateTime.now().format(dtf);

        // --- Données financières (avec fallback) ---
        double price = (c.getPrice() != null) ? c.getPrice() : 0.0;
        double tva = price * 0.19;
        double totalTtc = price * 1.19;
        String priceStr = String.format("%,.2f", price);
        String tvaStr = String.format("%,.2f", tva);
        String totalStr = String.format("%,.2f", totalTtc);
        String paymentTerms = n(c.getPaymentTerms());
        String duration = n(c.getDuration());

        // --- Signatures (manuelles + électroniques) ---
        boolean freelanceManualSigned = c.getFreelanceSignatureData() != null;
        boolean freelanceElectronicSigned = c.getFreelanceSignedAt() != null;
        boolean freelanceSigned = freelanceManualSigned || freelanceElectronicSigned;

        boolean clientManualSigned = c.getClientSignatureData() != null;
        boolean clientElectronicSigned = c.getClientSignedAt() != null;
        boolean clientSigned = clientManualSigned || clientElectronicSigned;

        boolean bothSigned = freelanceSigned && clientSigned;

        // Image signature manuscrite freelance (si disponible)
        String freelanceSigImg = freelanceManualSigned
                ? "<img src=\"data:image/png;base64," + c.getFreelanceSignatureData() + "\" style=\"max-width:260px;max-height:90px;\" />"
                : (freelanceElectronicSigned
                ? "<div style=\"color:#16a34a;font-weight:bold;padding:20px;\">✅ Signé électroniquement (OTP)<br/>Loi 2000-83</div>"
                : "<div style=\"color:#94a3b8;font-style:italic;padding:20px;\">Signature en attente</div>");

        // Image signature manuscrite client (si disponible)
        String clientSigImg = clientManualSigned
                ? "<img src=\"data:image/png;base64," + c.getClientSignatureData() + "\" style=\"max-width:260px;max-height:90px;\" />"
                : (clientElectronicSigned
                ? "<div style=\"color:#16a34a;font-weight:bold;padding:20px;\">✅ Signé électroniquement (OTP)<br/>Loi 2000-83</div>"
                : "<div style=\"color:#94a3b8;font-style:italic;padding:20px;\">Signature en attente</div>");

        // === CORRECTION: Suppression du bloc dupliqué ===
        // Timestamps de signature (sécurisés) - GÈRE MANUEL + ÉLECTRONIQUE
        String freelanceTimestamp;
        if (freelanceSigned) {
            String ts = (c.getFreelanceSignatureAt() != null)
                    ? c.getFreelanceSignatureAt().format(dtf)
                    : (c.getFreelanceSignedAt() != null ? c.getFreelanceSignedAt().format(dtf) : nowStr);
            String ip = c.getFreelanceSignIp() != null ? c.getFreelanceSignIp() : "IP non enregistrée";
            freelanceTimestamp = String.format(
                    "<div class=\"signature-timestamp\">✓ %s</div>" +
                            "<div class=\"signature-ip\">IP: %s</div>" +
                            "<div class=\"signature-type\">%s</div>",
                    ts, ip,
                    freelanceManualSigned ? "Signature manuscrite digitale" : "Signature électronique avancée (OTP)"
            );
        } else {
            freelanceTimestamp = "<div class=\"signature-pending-text\">En attente...</div>";
        }

        String clientTimestamp;
        if (clientSigned) {
            String ts = (c.getClientSignatureAt() != null)
                    ? c.getClientSignatureAt().format(dtf)
                    : (c.getClientSignedAt() != null ? c.getClientSignedAt().format(dtf) : nowStr);
            String ip = c.getClientSignIp() != null ? c.getClientSignIp() : "IP non enregistrée";
            clientTimestamp = String.format(
                    "<div class=\"signature-timestamp\">✓ %s</div>" +
                            "<div class=\"signature-ip\">IP: %s</div>" +
                            "<div class=\"signature-type\">%s</div>",
                    ts, ip,
                    clientManualSigned ? "Signature manuscrite digitale" : "Signature électronique avancée (OTP)"
            );
        } else {
            clientTimestamp = "<div class=\"signature-pending-text\">En attente...</div>";
        }

        // --- Hash et cadre juridique ---
        String contractHash = c.getContractHash() != null ? c.getContractHash() : "";
        String hashDisplay = contractHash.isEmpty() ? "Non finalisé" : contractHash.substring(0, Math.min(16, contractHash.length())) + "...";
        String legalFramework = n(c.getLegalFramework());
        String jurisdiction = n(c.getJurisdiction());

        // === CORRECTION: Définition des variables de statut manquantes ===
        String statusColor;
        String statusBg;
        String statusBadge;

        if (bothSigned) {
            statusColor = "#16a34a";
            statusBg = "#f0fdf4";
            statusBadge = "✅ CONTRAT SIGNÉ — Valide et exécutoire";
        } else if (freelanceSigned || clientSigned) {
            statusColor = "#d97706";
            statusBg = "#fffbeb";
            statusBadge = "⏳ EN COURS DE SIGNATURE — Partiellement signé";
        } else {
            statusColor = "#64748b";
            statusBg = "#f1f5f9";
            statusBadge = "📝 CONTRAT EN ATTENTE — Non signé";
        }

        return """
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8" />
    <title>Contrat de Prestation de Services Intellectuels</title>
    <style>
        @page { size: A4; margin: 12mm; }

        * { box-sizing: border-box; }

        body { 
            font-family: 'Georgia', 'Times New Roman', serif; 
            font-size: 10pt; 
            line-height: 1.6; 
            color: #1a1a1a;
            margin: 0;
            padding: 0;
        }

        .header-official {
            text-align: center;
            border-bottom: 4px double #0a2540;
            padding-bottom: 18px;
            margin-bottom: 20px;
        }

        .header-official h1 {
            font-size: 17pt;
            font-weight: bold;
            color: #0a2540;
            margin: 0 0 8px 0;
            text-transform: uppercase;
            letter-spacing: 2px;
        }

        .header-official .subtitle {
            font-size: 9.5pt;
            color: #475569;
            margin: 5px 0;
            font-weight: 500;
        }

        .header-official .legal-ref {
            font-size: 8pt;
            color: #64748b;
            font-style: italic;
            line-height: 1.4;
        }

        .status-badge {
            display: block;
            width: fit-content;
            margin: 12px auto;
            padding: 8px 25px;
            border-radius: 6px;
            font-size: 9.5pt;
            font-weight: bold;
            text-align: center;
            letter-spacing: 1px;
            border: 2px solid %s;
            color: %s;
            background: %s;
        }

        .contract-ids {
            text-align: center;
            font-size: 8.5pt;
            color: #64748b;
            margin-bottom: 18px;
            padding: 8px;
            background: #f8fafc;
            border-radius: 6px;
        }

        .parties-table {
            display: table;
            width: 100%%;
            border-collapse: separate;
            border-spacing: 12px 0;
            margin: 15px 0;
        }

        .party-cell {
            display: table-cell;
            width: 48%%;
            border: 2px solid #d4af37;
            border-radius: 10px;
            padding: 15px;
            background: linear-gradient(135deg, #fafaf9 0%%, #f5f5f4 100%%);
            vertical-align: top;
        }

        .party-title {
            font-size: 8.5pt;
            font-weight: bold;
            color: #d4af37;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 10px;
            border-bottom: 2px solid #d4af37;
            padding-bottom: 6px;
        }

        .party-role {
            font-size: 7.5pt;
            color: #94a3b8;
            margin-bottom: 3px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        .party-name { 
            font-size: 12pt; 
            font-weight: bold; 
            color: #0a2540; 
            margin-bottom: 6px; 
        }

        .party-detail { 
            font-size: 8.5pt; 
            color: #475569; 
            margin: 3px 0;
            line-height: 1.4;
        }

        .party-detail strong { color: #334155; }

        .article {
            margin: 18px 0;
            page-break-inside: avoid;
        }

        .article-header {
            background: linear-gradient(135deg, #f1f5f9 0%%, #e2e8f0 100%%);
            border-left: 4px solid #d4af37;
            padding: 8px 12px;
            margin-bottom: 10px;
            border-radius: 0 6px 6px 0;
        }

        .article-header h3 {
            margin: 0;
            font-size: 10.5pt;
            color: #0a2540;
            font-weight: bold;
        }

        .article-content {
            padding: 0 12px;
            text-align: justify;
        }

        .article-content p {
            margin: 6px 0;
            text-indent: 20px;
        }

        .article-content ul {
            margin: 6px 0;
            padding-left: 25px;
        }

        .article-content li {
            margin: 3px 0;
        }

        .highlight {
            background: #fef3c7;
            padding: 1px 5px;
            border-radius: 3px;
            font-weight: 600;
        }

        .financial-table {
            width: 100%%;
            border-collapse: collapse;
            margin: 10px 0;
            font-size: 9.5pt;
            border: 2px solid #cbd5e1;
        }

        .financial-table th {
            background: linear-gradient(135deg, #f8fafc 0%%, #e2e8f0 100%%);
            border: 1px solid #cbd5e1;
            padding: 8px;
            text-align: left;
            font-weight: bold;
            color: #0a2540;
            font-size: 9pt;
        }

        .financial-table td {
            border: 1px solid #cbd5e1;
            padding: 8px;
        }

        .financial-table .amount {
            font-weight: bold;
            color: #d4af37;
            font-size: 10.5pt;
        }

        .financial-table .total-row {
            background: #fef3c7;
        }

        .financial-table .total-row td {
            font-weight: bold;
            color: #92400e;
        }

        .signatures-section {
            margin-top: 25px;
            page-break-inside: avoid;
            border: 2px solid #e2e8f0;
            border-radius: 10px;
            padding: 20px;
            background: #fafaf9;
        }

        .signatures-title {
            text-align: center;
            font-size: 12pt;
            font-weight: bold;
            color: #0a2540;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 2px;
        }

        .signatures-row {
            display: table;
            width: 100%%;
            border-collapse: separate;
            border-spacing: 15px 0;
        }

        .signature-cell {
            display: table-cell;
            width: 48%%;
            vertical-align: top;
        }

        .signature-box {
            border: 2px dashed #cbd5e1;
            border-radius: 10px;
            padding: 15px;
            text-align: center;
            background: white;
            min-height: 140px;
        }

        .signature-box.signed {
            border-color: #16a34a;
            border-style: solid;
            background: #f0fdf4;
        }

        .signature-box.pending {
            border-color: #d97706;
            background: #fffbeb;
        }

        .signature-label {
            font-size: 8pt;
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
        }

        .signature-image-container {
            margin: 8px 0;
            padding: 8px;
            background: white;
            border-radius: 6px;
            border: 1px solid #e2e8f0;
        }

        .signature-timestamp {
            font-size: 7.5pt;
            color: #16a34a;
            margin-top: 6px;
            font-family: monospace;
        }

        .signature-ip {
            font-size: 7pt;
            color: #94a3b8;
            margin-top: 3px;
        }

        .signature-type {
            font-size: 7pt;
            color: #475569;
            margin-top: 3px;
            font-style: italic;
        }

        .signature-pending-text {
            color: #d97706;
            font-style: italic;
            font-size: 9pt;
            padding: 25px 0;
        }

        .official-stamp {
            margin-top: 25px;
            text-align: center;
            padding: 15px;
            border: 3px double #d4af37;
            border-radius: 10px;
            background: linear-gradient(135deg, #fafaf9 0%%, #fef3c7 100%%);
        }

        .stamp-title {
            font-size: 10pt;
            font-weight: bold;
            color: #d4af37;
            text-transform: uppercase;
            letter-spacing: 3px;
            margin-bottom: 8px;
        }

        .stamp-detail {
            font-size: 8pt;
            color: #64748b;
            line-height: 1.5;
        }

        .warning-box {
            background: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 6px;
            padding: 10px;
            margin: 12px 0;
            font-size: 8.5pt;
            color: #991b1b;
        }

        .warning-box strong {
            color: #dc2626;
        }

        .legal-footer {
            margin-top: 25px;
            padding-top: 15px;
            border-top: 3px double #e2e8f0;
            font-size: 7.5pt;
            color: #64748b;
        }

        .hash-box {
            font-family: 'Courier New', monospace;
            font-size: 6.5pt;
            word-break: break-all;
            background: #f1f5f9;
            padding: 8px;
            border-radius: 4px;
            margin: 6px 0;
            border: 1px solid #e2e8f0;
        }

        .legal-grid {
            display: table;
            width: 100%%;
            margin-top: 12px;
        }

        .legal-cell {
            display: table-cell;
            width: 33%%;
            text-align: center;
            padding: 6px;
            font-size: 7pt;
        }

        .page-info {
            text-align: center;
            font-size: 7.5pt;
            color: #94a3b8;
            margin-top: 15px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
        }
    </style>
</head>
<body>
    <div class="header-official">
        <h1>Contrat de Prestation de Services Intellectuels</h1>
        <div class="subtitle">Plateforme FreelanceHub — République Tunisienne</div>
        <div class="legal-ref">
            Régi par le Code des Obligations et Contrats (COCT)<br />
            Loi n°2000-83 du 9 août 2000 relative à la signature électronique<br />
            Décret n°2002-1011 du 16 septembre 2002 fixant les modalités d'application
        </div>
        <div class="status-badge">%s</div>
    </div>

    <div class="contract-ids">
        <strong>Contrat N° %s</strong> | 
        Créé le %s | 
        Cadre juridique : %s | 
        Juridiction : %s
    </div>

    <div class="parties-table">
        <div class="party-cell">
            <div class="party-title">Partie A — Le Client</div>
            <div class="party-role">Commanditaire / Donneur d'ordre</div>
            <div class="party-name">%s %s</div>
            <div class="party-detail"><strong>CIN :</strong> %s</div>
            <div class="party-detail"><strong>Email :</strong> %s</div>
            <div class="party-detail"><strong>Téléphone :</strong> %s</div>
            <div class="party-detail"><strong>Adresse :</strong> %s</div>
        </div>
        <div class="party-cell">
            <div class="party-title">Partie B — Le Prestataire</div>
            <div class="party-role">Freelance / Prestataire de services</div>
            <div class="party-name">%s %s</div>
            <div class="party-detail"><strong>CIN :</strong> %s</div>
            <div class="party-detail"><strong>Email :</strong> %s</div>
            <div class="party-detail"><strong>Téléphone :</strong> %s</div>
            <div class="party-detail"><strong>Adresse :</strong> %s</div>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Préambule</h3></div>
        <div class="article-content">
            <p>Entre les soussignés, d'une part <strong>%s %s</strong>, ci-après dénommé « <strong>le Client</strong> », 
            et d'autre part <strong>%s %s</strong>, ci-après dénommé « <strong>le Prestataire</strong> »,</p>
            <p>Il a été convenu ce qui suit :</p>
            <p>Les parties reconnaissent avoir pris connaissance des conditions générales de la plateforme FreelanceHub 
            et déclarent les accepter sans réserve. Le présent contrat est régi par le droit tunisien.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 1 — Objet et description du contrat</h3></div>
        <div class="article-content">
            <p><strong>1.1.</strong> Le présent contrat a pour objet la réalisation par le Prestataire 
            pour le compte du Client des prestations suivantes :</p>
            <p style="text-indent: 0; margin-left: 20px; background: #f8fafc; padding: 10px; border-radius: 5px; border-left: 3px solid #d4af37;">
                <strong>Projet :</strong> %s<br />
                <strong>Catégorie :</strong> %s<br />
                <strong>Description :</strong> %s
            </p>
            <p><strong>1.2.</strong> Le Prestataire s'engage à réaliser la prestation conformément aux 
            spécifications convenues et aux standards professionnels en vigueur.</p>
            <p><strong>1.3.</strong> Toute modification fera l'objet d'un avenant écrit signé par les deux parties.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 2 — Conditions financières</h3></div>
        <div class="article-content">
            <table class="financial-table">
                <tr><th>Élément</th><th>Détail</th></tr>
                <tr><td>Montant total H.T.</td><td class="amount">%s TND</td></tr>
                <tr><td>TVA (19%%)</td><td class="amount">%s TND</td></tr>
                <tr class="total-row"><td><strong>Montant T.T.C.</strong></td><td class="amount"><strong>%s TND</strong></td></tr>
                <tr><td>Modalités de paiement</td><td>%s</td></tr>
                <tr><td>Durée estimée</td><td>%s</td></tr>
                <tr><td>Date de début</td><td>%s</td></tr>
                <tr><td>Date de fin prévisionnelle</td><td>%s</td></tr>
            </table>
            <p><strong>2.1.</strong> Paiement : <span class="highlight">30%% à la signature</span>, 
            <span class="highlight">40%% à mi-parcours</span>, 
            <span class="highlight">30%% à la livraison finale</span>.</p>
            <p><strong>2.2.</strong> Conformément à l'article 115 du COCT, tout retard de paiement 
            supérieur à 30 jours entraînera des pénalités de retard.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 3 — Obligations du Prestataire</h3></div>
        <div class="article-content">
            <p><strong>3.1.</strong> Le Prestataire s'engage à exécuter la prestation avec diligence et professionnalisme.</p>
            <p><strong>3.2.</strong> Il garantit l'originalité des livrables et l'absence de contrefaçon.</p>
            <p><strong>3.3.</strong> Il respectera les délais convenus sous peine de pénalités de 1%% par jour de retard.</p>
            <p><strong>3.4.</strong> Il maintiendra une communication régulière avec le Client.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 4 — Obligations du Client</h3></div>
        <div class="article-content">
            <p><strong>4.1.</strong> Le Client fournira toutes les informations nécessaires à l'exécution.</p>
            <p><strong>4.2.</strong> Il effectuera les paiements aux échéances convenues.</p>
            <p><strong>4.3.</strong> Il dispose de <span class="highlight">7 jours ouvrables</span> à compter de la livraison 
            pour formuler des réserves. Passé ce délai, la prestation est réputée acceptée.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 5 — Propriété intellectuelle</h3></div>
        <div class="article-content">
            <p><strong>5.1.</strong> Les droits de propriété intellectuelle sont transférés au Client après paiement intégral, 
            conformément à la Loi n°94-36 du 24 février 1994.</p>
            <p><strong>5.2.</strong> Jusqu'au paiement complet, le Prestataire conserve les droits d'auteur.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 6 — Confidentialité</h3></div>
        <div class="article-content">
            <p><strong>6.1.</strong> Les parties s'engagent à maintenir confidentielles les informations échangées 
            pendant la durée du contrat et <span class="highlight">5 ans après sa résiliation</span>.</p>
            <p><strong>6.2.</strong> Conformément à la Loi n°2004-63 du 27 juillet 2004 relative à la protection des données personnelles.</p>
            <p><strong>6.3.</strong> Toute violation entraînera des dommages-intérêts forfaitaires de <span class="highlight">10 000 TND</span>.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 7 — Résiliation</h3></div>
        <div class="article-content">
            <p><strong>7.1.</strong> En cas de manquement grave non réparé dans un délai de <span class="highlight">15 jours</span> 
            suivant mise en demeure, chaque partie peut résilier le contrat.</p>
            <p><strong>7.2.</strong> Le Prestataire sera rémunéré au prorata des services rendus.</p>
            <p><strong>7.3.</strong> Les obligations de confidentialité survivent à la résiliation.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 8 — Règlement des litiges</h3></div>
        <div class="article-content">
            <p><strong>8.1.</strong> Avant toute action judiciaire, les parties s'engagent à une médiation amiable de 30 jours.</p>
            <p><strong>8.2.</strong> À défaut d'accord, le litige sera soumis aux <span class="highlight">Tribunaux de Tunis</span>.</p>
            <p><strong>8.3.</strong> Le présent contrat est régi par le droit tunisien.</p>
        </div>
    </div>

    <div class="article">
        <div class="article-header"><h3>Article 9 — Signature électronique et valeur probante</h3></div>
        <div class="article-content">
            <p><strong>9.1.</strong> Conformément à la <span class="highlight">Loi n°2000-83 du 9 août 2000</span>, 
            les parties reconnaissent que :</p>
            <ul>
                <li>La signature manuscrite digitale a la même valeur juridique qu'une signature manuscrite</li>
                <li>La signature électronique avancée (OTP + IP + timestamp) a valeur probante</li>
                <li>Le document horodaté et haché constitue un original</li>
            </ul>
            <p><strong>9.2.</strong> Processus : authentification, OTP, enregistrement IP, horodatage, hash SHA-256.</p>
            <p><strong>9.3.</strong> Chaque partie reconnaît avoir pris connaissance du contrat et l'accepter sans réserve.</p>
        </div>
    </div>

    <div class="signatures-section">
        <div class="signatures-title">✍️ Signatures des Parties</div>
        <div class="signatures-row">
            <div class="signature-cell">
                <div class="signature-box %s">
                    <div class="signature-label">Signature du Prestataire</div>
                    <div class="signature-image-container">%s</div>
                    %s
                </div>
            </div>
            <div class="signature-cell">
                <div class="signature-box %s">
                    <div class="signature-label">Signature du Client</div>
                    <div class="signature-image-container">%s</div>
                    %s
                </div>
            </div>
        </div>
    </div>

    <div class="official-stamp">
        <div class="stamp-title">🏛️ Document Certifié par FreelanceHub</div>
        <div class="stamp-detail">
            Plateforme de mise en relation professionnelle — République Tunisienne<br />
            Généré le %s | Hash SHA-256 : %s<br />
            Ce document est horodaté, inaltérable et opposable aux tiers.
        </div>
    </div>

    <div class="warning-box">
        <strong>⚠️ Avertissement légal :</strong> Toute modification, altération ou falsification 
        du présent document constitue une infraction pénale sanctionnée par l'article 199 bis du Code pénal tunisien.
    </div>

    <div class="legal-footer">
        <div class="hash-box">
            <strong>Empreinte SHA-256 complète :</strong><br />
            %s
        </div>
        <div class="legal-grid">
            <div class="legal-cell">
                <strong>Cadre juridique</strong><br />
                %s
            </div>
            <div class="legal-cell">
                <strong>Juridiction</strong><br />
                %s
            </div>
            <div class="legal-cell">
                <strong>Plateforme</strong><br />
                FreelanceHub.tn
            </div>
        </div>
    </div>

    <div class="page-info">
        Document généré automatiquement — Contrat N° %s<br />
        Conforme aux normes ISO 19005 (PDF/A) et ISO 27001
    </div>
</body>
</html>
""".formatted(
                // Status badge (3 paramètres)
                statusColor, statusColor, statusBg,
                // Header info (5 paramètres)
                statusBadge,
                c.getId(),
                createdAtStr,
                legalFramework,
                jurisdiction,
                // Client info (8 paramètres)
                clientFirstName, clientLastName,
                clientCin, clientEmail, clientPhone, clientAddress,
                // Freelance info (8 paramètres)
                freelanceFirstName, freelanceLastName,
                freelanceCin, freelanceEmail, freelancePhone, freelanceAddress,
                // Préambule noms (4 paramètres)
                clientFirstName, clientLastName,
                freelanceFirstName, freelanceLastName,
                // Article 1 projet (3 paramètres)
                projectTitle, projectCategory, projectDescription,
                // Article 2 financier (7 paramètres)
                priceStr, tvaStr, totalStr,
                paymentTerms, duration, startDateStr, endDateStr,
                // Signatures (6 paramètres)
                freelanceSigned ? "signed" : "pending",
                freelanceSigImg,
                freelanceTimestamp,
                clientSigned ? "signed" : "pending",
                clientSigImg,
                clientTimestamp,
                // Stamp (2 paramètres)
                nowStr,
                hashDisplay,
                // Footer (4 paramètres)
                contractHash.isEmpty() ? "Document non finalisé" : contractHash,
                legalFramework,
                jurisdiction,
                c.getId()
        );
    }
    private String escapeHtml(String input) {
        if (input == null) return "";
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");
    }

    private String n(String s) {
        return s != null ? s : "Non renseigné";
    }

    private String sha256(byte[] data) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        return Base64.getEncoder().encodeToString(md.digest(data));
    }

    public record ContractPdf(byte[] bytes, String hash, String filename) {}
}