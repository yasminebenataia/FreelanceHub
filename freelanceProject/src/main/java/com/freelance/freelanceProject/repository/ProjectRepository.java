package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Tous les projets d'un client
    List<Project> findByClientIdOrderByCreatedAtDesc(Long clientId);

    // Projets ouverts (pour les freelances)
    List<Project> findByStatusOrderByCreatedAtDesc(String status);
}