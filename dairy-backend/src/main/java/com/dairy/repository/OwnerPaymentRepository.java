package com.dairy.repository;

import com.dairy.entity.OwnerPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OwnerPaymentRepository extends JpaRepository<OwnerPayment, Integer> {
    List<OwnerPayment> findByOwnerId(Integer ownerId);
    List<OwnerPayment> findByAdminId(Integer adminId);
}
