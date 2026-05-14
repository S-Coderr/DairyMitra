package com.dairy.repository;

import com.dairy.entity.MilkCollection;
import com.dairy.entity.MilkPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface MilkCollectionRepository extends JpaRepository<MilkCollection, Integer> {

       List<MilkCollection> findByFarmerId(Integer farmerId);

       List<MilkCollection> findByOwnerId(Integer ownerId);

       List<MilkCollection> findByCompanyId(Integer companyId);

       List<MilkCollection> findByFarmerIdAndCollectionDate(Integer farmerId, LocalDate date);

       List<MilkCollection> findByOwnerIdAndCollectionDate(Integer ownerId, LocalDate date);

       @Query("SELECT mc FROM MilkCollection mc WHERE mc.company.id = :companyId " +
                     "AND mc.collectionDate = :date")
       List<MilkCollection> findByCompanyAndDate(@Param("companyId") Integer companyId,
                     @Param("date") LocalDate date);

       @Query("SELECT mc FROM MilkCollection mc WHERE mc.owner.id = :ownerId " +
                     "AND YEAR(mc.collectionDate) = :year AND MONTH(mc.collectionDate) = :month")
       List<MilkCollection> findByOwnerAndMonth(@Param("ownerId") Integer ownerId,
                     @Param("year") int year,
                     @Param("month") int month);

       @Query("SELECT mc FROM MilkCollection mc WHERE mc.company.id = :companyId " +
                     "AND YEAR(mc.collectionDate) = :year AND MONTH(mc.collectionDate) = :month")
       List<MilkCollection> findByCompanyAndMonth(@Param("companyId") Integer companyId,
                     @Param("year") int year,
                     @Param("month") int month);

       @Query("SELECT COALESCE(SUM(mc.amount), 0) FROM MilkCollection mc WHERE mc.farmer.id = :farmerId")
       BigDecimal getTotalAmountByFarmer(@Param("farmerId") Integer farmerId);
}
