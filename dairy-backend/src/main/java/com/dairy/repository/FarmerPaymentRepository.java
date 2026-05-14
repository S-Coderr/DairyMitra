package com.dairy.repository;

import com.dairy.entity.FarmerPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface FarmerPaymentRepository extends JpaRepository<FarmerPayment, Integer> {
    List<FarmerPayment> findByFarmerId(Integer farmerId);
    List<FarmerPayment> findByOwnerId(Integer ownerId);

    @Query("SELECT COALESCE(SUM(fp.amount), 0) FROM FarmerPayment fp WHERE fp.farmer.id = :farmerId")
    BigDecimal getTotalPaidToFarmer(@Param("farmerId") Integer farmerId);
}
