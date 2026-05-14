package com.dairy.repository;

import com.dairy.entity.TempRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TempRegistrationRepository extends JpaRepository<TempRegistration, Integer> {
    List<TempRegistration> findByUserTypeAndStatus(
        TempRegistration.UserType userType,
        TempRegistration.RegistrationStatus status
    );
    List<TempRegistration> findByStatus(TempRegistration.RegistrationStatus status);
    boolean existsByEmailAndStatus(String email, TempRegistration.RegistrationStatus status);
    boolean existsByPhoneAndStatus(String phone, TempRegistration.RegistrationStatus status);
}
