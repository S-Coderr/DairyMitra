package com.dairy.service;

import com.dairy.entity.*;
import com.dairy.exception.AppException;
import com.dairy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FarmerService {

    private final FarmerRepository farmerRepo;
    private final MilkCollectionRepository milkCollectionRepo;
    private final FarmerPaymentRepository farmerPaymentRepo;
    private final MilkPriceRepository milkPriceRepo;
    private final NotificationRepository notifRepo;

    // ─────────────────────────────────────────
    // PROFILE
    // ─────────────────────────────────────────

    @Transactional
    public Farmer updateProfile(Integer farmerId, Map<String, String> updates) {
        Farmer farmer = farmerRepo.findById(farmerId)
                .orElseThrow(() -> AppException.notFound("Farmer not found"));

        if (updates.containsKey("name"))
            farmer.setName(updates.get("name"));
        if (updates.containsKey("email"))
            farmer.setEmail(updates.get("email"));
        if (updates.containsKey("phone"))
            farmer.setPhone(updates.get("phone"));
        if (updates.containsKey("securityQuestion"))
            farmer.setSecurityQuestion(updates.get("securityQuestion"));
        if (updates.containsKey("securityAnswer"))
            farmer.setSecurityAnswer(updates.get("securityAnswer").toLowerCase().trim());

        return farmerRepo.save(farmer);
    }

    // ─────────────────────────────────────────
    // MILK COLLECTIONS
    // ─────────────────────────────────────────

    public List<MilkCollection> getMilkCollections(Integer farmerId, LocalDate date,
            Integer year, Integer month,
            String cattleType,
            java.math.BigDecimal fat,
            java.math.BigDecimal snf,
            java.math.BigDecimal quantity) {
        List<MilkCollection> base;
        if (date != null) {
            base = milkCollectionRepo.findByFarmerIdAndCollectionDate(farmerId, date);
        } else if (year != null && month != null) {
            base = milkCollectionRepo.findByFarmerId(farmerId).stream()
                    .filter(mc -> mc.getCollectionDate().getYear() == year &&
                            mc.getCollectionDate().getMonthValue() == month)
                    .toList();
        } else {
            base = milkCollectionRepo.findByFarmerId(farmerId);
        }

        if (cattleType != null && !cattleType.isBlank()) {
            base = base.stream()
                    .filter(mc -> mc.getCattleType() != null &&
                            mc.getCattleType().name().equalsIgnoreCase(cattleType))
                    .toList();
        }
        if (fat != null) {
            base = base.stream()
                    .filter(mc -> mc.getFat() != null && mc.getFat().compareTo(fat) == 0)
                    .toList();
        }
        if (snf != null) {
            base = base.stream()
                    .filter(mc -> mc.getSnf() != null && mc.getSnf().compareTo(snf) == 0)
                    .toList();
        }
        if (quantity != null) {
            base = base.stream()
                    .filter(mc -> mc.getQuantityLiters() != null && mc.getQuantityLiters().compareTo(quantity) == 0)
                    .toList();
        }

        return base;
    }

    // ─────────────────────────────────────────
    // PAYMENTS
    // ─────────────────────────────────────────

    public List<FarmerPayment> getPayments(Integer farmerId) {
        return farmerPaymentRepo.findByFarmerId(farmerId);
    }

    public Map<String, Object> getPaymentSummary(Integer farmerId) {
        java.math.BigDecimal totalEarned = milkCollectionRepo.findByFarmerId(farmerId).stream()
                .map(mc -> mc.getAmount())
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        java.math.BigDecimal totalPaid = farmerPaymentRepo.findByFarmerId(farmerId).stream()
                .map(p -> p.getAmount())
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        java.math.BigDecimal totalPending = totalEarned.subtract(totalPaid);

        return Map.of(
                "totalEarned", totalEarned,
                "totalPaid", totalPaid,
                "totalPending", totalPending
        );
    }

    // ─────────────────────────────────────────
    // PRICES
    // ─────────────────────────────────────────

    public List<MilkPrice> getPrices(Integer farmerId) {
        Farmer farmer = farmerRepo.findById(farmerId)
                .orElseThrow(() -> AppException.notFound("Farmer not found"));
        return milkPriceRepo.findByCompanyIdOrderByEffectiveFromDesc(farmer.getCompany().getId());
    }

    // ─────────────────────────────────────────
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    public List<Notification> getNotifications(Integer farmerId) {
        return notifRepo.findByReceiverTypeAndReceiverIdOrderByCreatedAtDesc(
                Notification.ActorType.farmer, farmerId);
    }

    @Transactional
    public Notification markNotificationRead(Integer farmerId, Integer notificationId) {
        Notification notif = notifRepo.findByIdAndReceiverTypeAndReceiverId(
                notificationId, Notification.ActorType.farmer, farmerId)
                .orElseThrow(() -> AppException.notFound("Notification not found"));
        notif.setIsRead(true);
        return notifRepo.save(notif);
    }
}
