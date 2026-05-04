package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.Notification;
import com.freelance.freelanceProject.repository.NotificationRepository;
import com.freelance.freelanceProject.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository         userRepository;

    // ── GET /api/notifications/{userId} ─────────────────────
    @GetMapping("/{userId}")
    public ResponseEntity<?> getNotifications(@PathVariable Long userId) {
        List<Notification> notifs =
                notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(notifs.stream().map(this::toMap).toList());
    }

    // ── GET /api/notifications/{userId}/count ───────────────
    @GetMapping("/{userId}/count")
    public ResponseEntity<?> getUnreadCount(@PathVariable Long userId) {
        long count = notificationRepository.countByUserIdAndIsReadFalse(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    // ── PUT /api/notifications/{userId}/read ────────────────
    @PutMapping("/{userId}/read")
    public ResponseEntity<?> markAllRead(@PathVariable Long userId) {
        notificationRepository.markAllAsRead(userId);
        return ResponseEntity.ok(Map.of("message", "Toutes les notifications lues"));
    }

    private Map<String, Object> toMap(Notification n) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",        n.getId());
        map.put("message",   n.getMessage());
        map.put("type",      n.getType());
        map.put("isRead",    n.getIsRead());
        map.put("createdAt", n.getCreatedAt().toString());
        return map;
    }
}