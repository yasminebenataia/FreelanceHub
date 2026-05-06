package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {
    List<Contract> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);
    List<Contract> findByClientIdOrderByCreatedAtDesc(Long clientId);
    Optional<Contract> findByProposalId(Long proposalId);
}