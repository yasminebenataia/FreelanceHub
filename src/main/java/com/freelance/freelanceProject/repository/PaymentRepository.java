package com.freelance.freelanceProject.repository;

import com.freelance.freelanceProject.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByStripePaymentIntentId(String stripePaymentIntentId);

    List<Payment> findByContractId(Long contractId);

    List<Payment> findByClientIdOrderByCreatedAtDesc(Long clientId);

    List<Payment> findByFreelanceIdOrderByCreatedAtDesc(Long freelanceId);

    List<Payment> findByStatus(String status);
}