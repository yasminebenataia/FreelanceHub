package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Contract;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {

    @EntityGraph(attributePaths = {"proposal", "project", "client", "freelance"})
    List<Contract> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);

    @EntityGraph(attributePaths = {"proposal", "project", "client", "freelance"})
    List<Contract> findByClientIdOrderByCreatedAtDesc(Long clientId);

    @EntityGraph(attributePaths = {"proposal", "project", "client", "freelance"})
    Optional<Contract> findByProposalId(Long proposalId);

    @EntityGraph(attributePaths = {"proposal", "project", "client", "freelance"})
    Optional<Contract> findById(Long id);

    @EntityGraph(attributePaths = {"proposal", "project", "client", "freelance"})
    List<Contract> findByFreelanceIdAndStatusOrderByCreatedAtDesc(Long freelanceId, String status);

    long countByFreelanceIdAndStatus(Long freelanceId, String status);

    Optional<Contract> findByContractHash(String contractHash);
}