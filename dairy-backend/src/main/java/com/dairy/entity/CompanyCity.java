package com.dairy.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "company_cities")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompanyCity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    @JsonIgnore
    private DairyCompany company;

    @Column(length = 100)
    private String state;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(name = "is_active")
    private Boolean isActive = true;
}
