package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewRepository       reviewRepository;
    private final ContractRepository     contractRepository;
    private final UserRepository         userRepository;
    private final NotificationRepository notificationRepository;

    @Autowired
    public ReviewController(ReviewRepository reviewRepository,
                            ContractRepository contractRepository,
                            UserRepository userRepository,
                            NotificationRepository notificationRepository) {
        this.reviewRepository       = reviewRepository;
        this.contractRepository     = contractRepository;
        this.userRepository         = userRepository;
        this.notificationRepository = notificationRepository;
    }

    // ── GET /api/reviews/freelance/{freelanceId} ─────────────
    @GetMapping("/freelance/{freelanceId}")
    public ResponseEntity<?> getFreelanceReviews(@PathVariable Long freelanceId) {
        List<Review> reviews = reviewRepository.findByFreelanceIdOrderByCreatedAtDesc(freelanceId);
        Double avg           = reviewRepository.findAverageRatingByFreelanceId(freelanceId);

        Map<String, Object> result = new HashMap<>();
        result.put("reviews",       reviews.stream().map(this::toMap).toList());
        result.put("averageRating", avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        result.put("totalReviews",  reviews.size());
        return ResponseEntity.ok(result);
    }

    // ── POST /api/reviews ─ Le CLIENT poste une review ───────
    @PostMapping
    public ResponseEntity<?> createReview(@RequestBody Map<String, Object> body) {
        Long    contractId  = Long.parseLong(body.get("contractId").toString());
        Long    reviewerId  = Long.parseLong(body.get("reviewerId").toString());
        Long    freelanceId = Long.parseLong(body.get("freelanceId").toString());
        Integer rating      = Integer.parseInt(body.get("rating").toString());
        String  comment     = body.getOrDefault("comment", "").toString();

        if (reviewRepository.existsByContractId(contractId)) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Vous avez déjà évalué ce freelance pour ce contrat"));
        }

        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new RuntimeException("Contrat introuvable"));
        User reviewer  = userRepository.findById(reviewerId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        User freelance = userRepository.findById(freelanceId)
                .orElseThrow(() -> new RuntimeException("Freelance introuvable"));

        Review review = Review.builder()
                .contract(contract)
                .reviewer(reviewer)
                .freelance(freelance)
                .rating(rating)
                .comment(comment)
                .build();

        reviewRepository.save(review);

        // Notifier le freelance
        String reviewerName = reviewer.getFirstName() + " " + reviewer.getLastName();
        String projectTitle = contract.getProject().getTitle();

        Notification notif = Notification.builder()
                .user(freelance)
                .message("⭐ " + reviewerName + " vous a laissé une évaluation "
                        + rating + "/5 pour \"" + projectTitle + "\"")
                .type("SUCCESS")
                .build();
        notificationRepository.save(notif);

        return ResponseEntity.ok(toMap(review));
    }

    // ── GET /api/reviews/contract/{contractId}/exists ────────
    @GetMapping("/contract/{contractId}/exists")
    public ResponseEntity<?> checkExists(@PathVariable Long contractId) {
        boolean exists = reviewRepository.existsByContractId(contractId);
        return ResponseEntity.ok(Map.of("exists", exists));
    }

    // ── Helper ───────────────────────────────────────────────
    private Map<String, Object> toMap(Review r) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",           r.getId());
        map.put("rating",       r.getRating());
        map.put("comment",      r.getComment() != null ? r.getComment() : "");
        map.put("reviewerName", r.getReviewer().getFirstName() + " " + r.getReviewer().getLastName());
        map.put("reviewerId",   r.getReviewer().getId());
        map.put("projectTitle", r.getContract().getProject().getTitle());
        map.put("contractId",   r.getContract().getId());
        map.put("createdAt",    r.getCreatedAt().toString());
        return map;
    }
}