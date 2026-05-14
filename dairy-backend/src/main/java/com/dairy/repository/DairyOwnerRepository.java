package com.dairy.repository;

import com.dairy.entity.DairyOwner;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DairyOwnerRepository extends JpaRepository<DairyOwner, Integer> {
    Optional<DairyOwner> findByEmail(String email);

    Optional<DairyOwner> findByPhone(String phone);

    Optional<DairyOwner> findByEmailOrPhone(String email, String phone);

    List<DairyOwner> findByCompanyIdAndIsActiveTrue(Integer companyId);

    List<DairyOwner> findByAdminIdAndIsActiveTrue(Integer adminId);

    List<DairyOwner> findByCompanyIdAndCityAndIsActiveTrue(Integer companyId, String city);

    List<DairyOwner> findByIsActiveTrue();

    List<DairyOwner> findByIsActiveFalse();

    long countByIsActiveTrue();

    long countByIsActiveFalse();
}
