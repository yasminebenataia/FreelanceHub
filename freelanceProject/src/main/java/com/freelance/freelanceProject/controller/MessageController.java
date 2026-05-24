package com.freelance.freelanceProject.controller;

import com.freelance.freelanceProject.entity.*;
import com.freelance.freelanceProject.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageRepository     messageRepository;
    private final UserRepository        userRepository;
    private final ProjectRepository     projectRepository;
    private final NotificationRepository notificationRepository;

    // ── GET /api/messages/{user1}/{user2}/{projectId} ───────
    @GetMapping("/{user1}/{user2}/{projectId}")
    public ResponseEntity<?> getConversation(
            @PathVariable Long user1,
            @PathVariable Long user2,
            @PathVariable Long projectId) {

        List<Message> messages = messageRepository.findConversation(user1, user2, projectId);
        return ResponseEntity.ok(messages.stream().map(this::toMap).toList());
    }

    // ── GET /api/messages/conversations/{userId} ────────────
    @GetMapping("/conversations/{userId}")
    public ResponseEntity<?> getConversations(@PathVariable Long userId) {
        List<Message> allMessages = messageRepository.findAllByUserId(userId);

        // Grouper par (otherUserId + projectId) pour avoir une conversation unique
        Map<String, Map<String, Object>> conversations = new LinkedHashMap<>();

        for (Message m : allMessages) {
            Long otherId  = m.getSender().getId().equals(userId)
                    ? m.getReceiver().getId()
                    : m.getSender().getId();
            User other    = m.getSender().getId().equals(userId)
                    ? m.getReceiver()
                    : m.getSender();

            String key = otherId + "_" + m.getProject().getId();

            if (!conversations.containsKey(key)) {
                Map<String, Object> conv = new HashMap<>();
                conv.put("otherUserId",   otherId);
                conv.put("otherName",     other.getFirstName() + " " + other.getLastName());
                conv.put("otherPhoto",    other.getPhotoUrl() != null ? other.getPhotoUrl() : "");
                conv.put("projectId",     m.getProject().getId());
                conv.put("projectTitle",  m.getProject().getTitle());
                conv.put("lastMessage",   m.getContent());
                conv.put("lastMessageAt", m.getCreatedAt().toString());
                conv.put("isRead",        m.getIsRead());
                conv.put("isMine",        m.getSender().getId().equals(userId));
                conversations.put(key, conv);
            }
        }

        return ResponseEntity.ok(new ArrayList<>(conversations.values()));
    }

    // ── POST /api/messages ─ Envoyer un message ─────────────
    @PostMapping
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, Object> body) {
        Long senderId   = Long.parseLong(body.get("senderId").toString());
        Long receiverId = Long.parseLong(body.get("receiverId").toString());
        Long projectId  = Long.parseLong(body.get("projectId").toString());
        String content  = body.get("content").toString();

        User sender   = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender introuvable"));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver introuvable"));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Projet introuvable"));

        Message msg = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .project(project)
                .content(content)
                .build();

        messageRepository.save(msg);

        // ✅ Notification au destinataire
        String senderName = sender.getFirstName() + " " + sender.getLastName();
        Notification notif = Notification.builder()
                .user(receiver)
                .message("💬 " + senderName + " vous a envoyé un message pour \""
                        + project.getTitle() + "\"")
                .type("INFO")
                .build();
        notificationRepository.save(notif);

        return ResponseEntity.ok(toMap(msg));
    }

    // ── PUT /api/messages/read/{user1}/{user2}/{projectId} ──
    @PutMapping("/read/{user1}/{user2}/{projectId}")
    public ResponseEntity<?> markAsRead(
            @PathVariable Long user1,
            @PathVariable Long user2,
            @PathVariable Long projectId) {
        messageRepository.markAsRead(user2, user1, projectId);
        return ResponseEntity.ok(Map.of("message", "Messages lus"));
    }

    private Map<String, Object> toMap(Message m) {
        Map<String, Object> map = new HashMap<>();
        map.put("id",         m.getId());
        map.put("senderId",   m.getSender().getId());
        map.put("senderName", m.getSender().getFirstName() + " " + m.getSender().getLastName());
        map.put("receiverId", m.getReceiver().getId());
        map.put("content",    m.getContent());
        map.put("isRead",     m.getIsRead());
        map.put("createdAt",  m.getCreatedAt().toString());
        return map;
    }
}