package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);

    Optional<Review> findByContractId(Long contractId);

    boolean existsByContractId(Long contractId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.freelance.id = :freelanceId")
    Double findAverageRatingByFreelanceId(@Param("freelanceId") Long freelanceId);
}