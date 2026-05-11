package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {

    List<Portfolio> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);
}