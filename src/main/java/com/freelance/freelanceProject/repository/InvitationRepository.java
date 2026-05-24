package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InvitationRepository extends JpaRepository<Invitation, Long> {
    List<Invitation> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);
    List<Invitation> findByClientIdOrderByCreatedAtDesc(Long clientId);
    boolean existsByClientIdAndFreelanceIdAndProjectId(Long clientId, Long freelanceId, Long projectId);
}