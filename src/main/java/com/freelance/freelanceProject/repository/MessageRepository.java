package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    // Tous les messages entre 2 utilisateurs pour un projet
    @Query("SELECT m FROM Message m WHERE " +
            "((m.sender.id = :user1 AND m.receiver.id = :user2) OR " +
            "(m.sender.id = :user2 AND m.receiver.id = :user1)) " +
            "AND m.project.id = :projectId " +
            "ORDER BY m.createdAt ASC")
    List<Message> findConversation(
            @Param("user1") Long user1,
            @Param("user2") Long user2,
            @Param("projectId") Long projectId
    );

    // Toutes les conversations d'un utilisateur (dernier message de chaque conversation)
    @Query("SELECT DISTINCT m FROM Message m WHERE " +
            "m.sender.id = :userId OR m.receiver.id = :userId " +
            "ORDER BY m.createdAt DESC")
    List<Message> findAllByUserId(@Param("userId") Long userId);

    // Compter les messages non lus pour un utilisateur
    long countBySenderIdAndReceiverIdAndIsReadFalse(Long senderId, Long receiverId);

    // Marquer comme lu
    @Modifying
    @Transactional
    @Query("UPDATE Message m SET m.isRead = true WHERE " +
            "m.sender.id = :senderId AND m.receiver.id = :receiverId " +
            "AND m.project.id = :projectId")
    void markAsRead(@Param("senderId") Long senderId,
                    @Param("receiverId") Long receiverId,
                    @Param("projectId") Long projectId);
}