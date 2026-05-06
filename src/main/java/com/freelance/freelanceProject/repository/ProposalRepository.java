package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Proposal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProposalRepository extends JpaRepository<Proposal, Long> {
    List<Proposal> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);
    List<Proposal> findByProjectId(Long projectId);
    boolean existsByProjectIdAndFreelanceId(Long projectId, Long freelanceId);
    long countByProjectId(Long projectId);
}