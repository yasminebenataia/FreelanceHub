package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    // ✅ Update direct en base — bypasse le cache Hibernate
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.photoUrl = :photoUrl WHERE u.id = :userId")
    int updatePhotoUrl(@Param("userId") Long userId, @Param("photoUrl") String photoUrl);
}