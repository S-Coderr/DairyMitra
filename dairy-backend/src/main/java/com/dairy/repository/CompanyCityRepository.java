package com.dairy.repository;

import com.dairy.entity.CompanyCity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanyCityRepository extends JpaRepository<CompanyCity, Integer> {
    List<CompanyCity> findByCompanyIdAndIsActiveTrue(Integer companyId);
    void deleteByCompanyId(Integer companyId);
}
