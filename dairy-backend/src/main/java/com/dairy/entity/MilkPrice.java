package com.dairy.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "milk_prices")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MilkPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private DairyCompany company;

    @Enumerated(EnumType.STRING)
    @Column(name = "cattle_type", nullable = false)
    private CattleType cattleType;

    @Column(name = "fat_price_per_kg", nullable = false, precision = 8, scale = 2)
    private BigDecimal fatPricePerKg;

    @Column(name = "snf_price_per_kg", nullable = false, precision = 8, scale = 2)
    private BigDecimal snfPricePerKg;

    @Column(name = "effective_from", nullable = false)
    private LocalDateTime effectiveFrom;

    @Column(name = "effective_to")
    private LocalDateTime effectiveTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "set_by", nullable = false)
    private DairyCompanyAdmin setBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum CattleType {
        cow, buffalo
    }
}
