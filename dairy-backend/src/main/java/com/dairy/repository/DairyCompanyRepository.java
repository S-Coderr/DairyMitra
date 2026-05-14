package com.dairy.repository;

import com.dairy.entity.DairyCompany;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DairyCompanyRepository extends JpaRepository<DairyCompany, Integer> {
    List<DairyCompany> findByIsActiveTrue();

    List<DairyCompany> findByIsActiveFalse();

    long countByIsActiveTrue();

    long countByIsActiveFalse();

    boolean existsByName(String name);
}
