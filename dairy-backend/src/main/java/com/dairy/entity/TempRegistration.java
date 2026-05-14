package com.dairy.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "temp_registrations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class TempRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 150)
    private String email;

    @Column(length = 15)
    private String phone;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(name = "security_question", nullable = false, length = 255)
    private String securityQuestion;

    @Column(name = "security_answer", nullable = false, length = 255)
    private String securityAnswer;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_type", nullable = false)
    private UserType userType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private DairyCompany company;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(name = "dairy_name", length = 200)
    private String dairyName;

    @Column(name = "dairy_city", length = 100)
    private String dairyCity;

    @Column(name = "cattle_details", columnDefinition = "TEXT")
    private String cattleDetails;

    @Enumerated(EnumType.STRING)
    private RegistrationStatus status = RegistrationStatus.pending;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "registered_at")
    private LocalDateTime registeredAt = LocalDateTime.now();

    // Extra field to track which dairy owner this farmer/owner is applying to
    @Column(name = "owner_id")
    private Integer ownerId;

    @Column(name = "admin_id")
    private Integer adminId;

    public enum UserType {
        farmer, dairy_owner, dairy_company_admin
    }

    public enum RegistrationStatus {
        pending, approved, rejected
    }
}
