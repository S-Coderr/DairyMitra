package com.dairy.repository;

import com.dairy.entity.CompanySubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanySubscriptionRepository extends JpaRepository<CompanySubscription, Integer> {
    List<CompanySubscription> findByCompanyId(Integer companyId);
}
