package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.FreelanceProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FreelanceProfileRepository extends JpaRepository<FreelanceProfile, Long> {
    Optional<FreelanceProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
}