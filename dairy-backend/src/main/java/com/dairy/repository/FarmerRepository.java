package com.dairy.repository;

import com.dairy.entity.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface FarmerRepository extends JpaRepository<Farmer, Integer> {
    Optional<Farmer> findByEmail(String email);

    Optional<Farmer> findByPhone(String phone);

    Optional<Farmer> findByEmailOrPhone(String email, String phone);

    List<Farmer> findByOwnerIdAndIsActiveTrue(Integer ownerId);

    List<Farmer> findByOwnerIdAndIsActiveFalse(Integer ownerId);

    List<Farmer> findByOwnerId(Integer ownerId);

    List<Farmer> findByIsActiveTrue();

    List<Farmer> findByIsActiveFalse();

    @Query("SELECT f FROM Farmer f WHERE f.owner.id = :ownerId AND " +
            "(LOWER(f.name) LIKE LOWER(CONCAT(:q, '%')) OR f.farmerCode LIKE CONCAT(:q, '%')) " +
            "AND f.isActive = true")
    List<Farmer> searchByNameOrCode(@Param("ownerId") Integer ownerId, @Param("q") String q);

    long countByIsActiveTrue();

    long countByIsActiveFalse();
}
