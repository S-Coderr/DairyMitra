package com.dairy.repository;

import com.dairy.entity.MilkPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MilkPriceRepository extends JpaRepository<MilkPrice, Integer> {

    List<MilkPrice> findByCompanyIdOrderByEffectiveFromDesc(Integer companyId);

    // Find active price for a company + cattle type on a given date
    @Query("SELECT p FROM MilkPrice p WHERE p.company.id = :companyId " +
           "AND p.cattleType = :cattleType " +
           "AND p.effectiveFrom <= :collectionDate " +
           "AND (p.effectiveTo IS NULL OR p.effectiveTo >= :collectionDate) " +
           "ORDER BY p.effectiveFrom DESC")
    List<MilkPrice> findActivePrices(
        @Param("companyId") Integer companyId,
        @Param("cattleType") MilkPrice.CattleType cattleType,
        @Param("collectionDate") java.time.LocalDateTime collectionDate
    );

    // Find currently active price (effectiveTo IS NULL) for closing
    @Query("SELECT p FROM MilkPrice p WHERE p.company.id = :companyId " +
           "AND p.cattleType = :cattleType AND p.effectiveTo IS NULL " +
           "ORDER BY p.createdAt DESC")
    List<MilkPrice> findCurrentActivePrices(
        @Param("companyId") Integer companyId,
        @Param("cattleType") MilkPrice.CattleType cattleType
    );
}
