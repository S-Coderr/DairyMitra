package com.dairy.repository;

import com.dairy.entity.SuperAdmin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SuperAdminRepository extends JpaRepository<SuperAdmin, Integer> {
    Optional<SuperAdmin> findByEmail(String email);
    Optional<SuperAdmin> findByPhone(String phone);
    Optional<SuperAdmin> findByEmailOrPhone(String email, String phone);
}
