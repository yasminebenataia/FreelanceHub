package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.FreelanceProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FreelanceProfileRepository extends JpaRepository<FreelanceProfile, Long> {
    Optional<FreelanceProfile> findByUserId(Long userId);
}