package com.dairy.repository;

import com.dairy.entity.DairyCompanyAdmin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DairyCompanyAdminRepository extends JpaRepository<DairyCompanyAdmin, Integer> {
    Optional<DairyCompanyAdmin> findByEmail(String email);

    Optional<DairyCompanyAdmin> findByPhone(String phone);

    Optional<DairyCompanyAdmin> findByEmailOrPhone(String email, String phone);

    List<DairyCompanyAdmin> findByCompanyId(Integer companyId);

    List<DairyCompanyAdmin> findByIsActiveTrue();

    List<DairyCompanyAdmin> findByIsActiveFalse();

    long countByIsActiveTrue();

    long countByIsActiveFalse();
}
