package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    // ── Basic Queries ─────────────────────────────────────────

    List<Project> findByClientIdOrderByCreatedAtDesc(Long clientId);

    List<Project> findByStatusOrderByCreatedAtDesc(String status);

    // ── Search & Filter ───────────────────────────────────────

    @Query("""
        SELECT p FROM Project p
        WHERE p.status = :status
          AND (:search IS NULL OR
               LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:category IS NULL OR
               LOWER(p.category) = LOWER(:category))
        ORDER BY p.createdAt DESC
        """)
    List<Project> findByStatusAndFilters(
            @Param("status")   String status,
            @Param("search")   String search,
            @Param("category") String category
    );

    // ── Budget Range ──────────────────────────────────────────

    @Query("""
        SELECT p FROM Project p
        WHERE p.status = 'OUVERT'
          AND (:minBudget IS NULL OR p.budget >= :minBudget)
          AND (:maxBudget IS NULL OR p.budget <= :maxBudget)
        ORDER BY p.createdAt DESC
        """)
    List<Project> findOpenProjectsByBudgetRange(
            @Param("minBudget") BigDecimal minBudget,
            @Param("maxBudget") BigDecimal maxBudget
    );

    // ── Statistics ────────────────────────────────────────────

    @Query("SELECT COUNT(p) FROM Project p WHERE p.client.id = :clientId AND p.status = :status")
    Long countByClientIdAndStatus(
            @Param("clientId") Long   clientId,
            @Param("status")   String status
    );

    @Query("SELECT DISTINCT p.category FROM Project p ORDER BY p.category")
    List<String> findDistinctCategories();
}