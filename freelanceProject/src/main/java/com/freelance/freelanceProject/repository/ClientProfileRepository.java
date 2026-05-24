package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.ClientProfile;
import com.freelance.freelanceProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClientProfileRepository extends JpaRepository<ClientProfile, Long> {

    Optional<ClientProfile> findByUser(User user);

    Optional<ClientProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}