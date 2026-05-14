package com.dairy.service;

import com.dairy.dto.request.MilkCollectionRequest;
import com.dairy.entity.*;
import com.dairy.exception.AppException;
import com.dairy.repository.*;
import com.dairy.util.FileUtil;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OwnerService {

    private final DairyOwnerRepository ownerRepo;
    private final FarmerRepository farmerRepo;
    private final TempRegistrationRepository tempRepo;
    private final MilkCollectionRepository milkCollectionRepo;
    private final MilkPriceRepository milkPriceRepo;
    private final FarmerPaymentRepository farmerPaymentRepo;
    private final NotificationService notifService;
    private final FileUtil fileUtil;

    // ─────────────────────────────────────────
    // PROFILE
    // ─────────────────────────────────────────

    @Transactional
    public DairyOwner updateProfile(Integer ownerId, Map<String, String> updates) {
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));

        if (updates.containsKey("name"))
            owner.setName(updates.get("name"));
        if (updates.containsKey("email"))
            owner.setEmail(updates.get("email"));
        if (updates.containsKey("phone"))
            owner.setPhone(updates.get("phone"));
        if (updates.containsKey("securityQuestion"))
            owner.setSecurityQuestion(updates.get("securityQuestion"));
        if (updates.containsKey("securityAnswer"))
            owner.setSecurityAnswer(updates.get("securityAnswer").toLowerCase().trim());

        return ownerRepo.save(owner);
    }

    // ─────────────────────────────────────────
    // FARMER APPROVALS
    // ─────────────────────────────────────────

    public List<TempRegistration> getPendingFarmers(Integer ownerId) {
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));

        return tempRepo.findByUserTypeAndStatus(
                TempRegistration.UserType.farmer,
                TempRegistration.RegistrationStatus.pending).stream()
                .filter(t -> t.getOwnerId() != null && t.getOwnerId().equals(ownerId))
                .toList();
    }

    @Transactional
    public Farmer approveFarmer(Integer tempId, Integer ownerId) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));

        if (temp.getStatus() != TempRegistration.RegistrationStatus.pending) {
            throw AppException.badRequest("ALREADY_PROCESSED", "Already " + temp.getStatus());
        }

        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));

        String tempCode = buildTempCode();

        Farmer farmer = new Farmer();
        farmer.setFarmerCode(tempCode);
        farmer.setName(temp.getName());
        farmer.setEmail(temp.getEmail());
        farmer.setPhone(temp.getPhone());
        farmer.setPassword(temp.getPassword());
        farmer.setSecurityQuestion(temp.getSecurityQuestion());
        farmer.setSecurityAnswer(temp.getSecurityAnswer());
        farmer.setCompany(owner.getCompany());
        farmer.setAdmin(owner.getAdmin());
        farmer.setOwner(owner);
        farmer.setCity(temp.getCity());
        farmer.setApprovedBy(owner);
        farmer.setApprovedAt(LocalDateTime.now());

        // Parse cattle details from registration
        if (temp.getCattleDetails() != null) {
            try {
                // cattleDetails is stored as JSON string: {"hasCow":true,"cowCount":3,...}
                // Simple parsing
                String details = temp.getCattleDetails();
                farmer.setHasCow(details.contains("\"hasCow\":true"));
                farmer.setHasBuffalo(details.contains("\"hasBuffalo\":true"));
            } catch (Exception ignored) {
            }
        }

        Farmer saved = farmerRepo.save(farmer);

        String farmerCode = String.format("FRM%03d%04d", owner.getCompany().getId(), saved.getId());
        saved.setFarmerCode(farmerCode);
        farmerRepo.save(saved);

        temp.setStatus(TempRegistration.RegistrationStatus.approved);
        tempRepo.save(temp);

        // Notify farmer
        notifService.saveNotification(Notification.ActorType.dairy_owner, ownerId,
                Notification.ActorType.farmer, saved.getId(),
                "Your registration as Farmer has been approved. Your farmer code is: " + farmerCode,
                Notification.NotifType.approval);

        return saved;
    }

    @Transactional
    public void rejectFarmer(Integer tempId, String reason) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));
        temp.setStatus(TempRegistration.RegistrationStatus.rejected);
        temp.setRejectionReason(reason);
        tempRepo.save(temp);
    }

    @Transactional
    public void deactivateFarmer(Integer farmerId, Integer ownerId) {
        Farmer farmer = farmerRepo.findById(farmerId)
                .orElseThrow(() -> AppException.notFound("Farmer not found"));

        if (!farmer.getOwner().getId().equals(ownerId)) {
            throw AppException.forbidden("Not authorized");
        }

        // Check for unpaid dues
        BigDecimal totalCollected = milkCollectionRepo.getTotalAmountByFarmer(farmerId);
        BigDecimal totalPaid = farmerPaymentRepo.getTotalPaidToFarmer(farmerId);

        if (totalCollected.compareTo(totalPaid) > 0) {
            throw AppException.badRequest("FARMER_HAS_DUES",
                    "Farmer has unpaid dues of Rs." + totalCollected.subtract(totalPaid) + ". Cannot deactivate.");
        }

        farmer.setIsActive(false);
        farmerRepo.save(farmer);
    }

    public List<Farmer> searchFarmers(Integer ownerId, String query) {
        return farmerRepo.searchByNameOrCode(ownerId, query);
    }

    public List<Farmer> getFarmers(Integer ownerId, Boolean active) {
        if (active == null) {
            return farmerRepo.findByOwnerId(ownerId);
        }
        return active ? farmerRepo.findByOwnerIdAndIsActiveTrue(ownerId)
                : farmerRepo.findByOwnerIdAndIsActiveFalse(ownerId);
    }

    public Map<String, Object> getFarmerProfile(Integer farmerId, Integer ownerId) {
        Farmer farmer = farmerRepo.findById(farmerId)
                .orElseThrow(() -> AppException.notFound("Farmer not found"));
        if (!farmer.getOwner().getId().equals(ownerId)) {
            throw AppException.forbidden("Not authorized");
        }
        List<MilkCollection> collections = milkCollectionRepo.findByFarmerId(farmerId);
        List<FarmerPayment> payments = farmerPaymentRepo.findByFarmerId(farmerId);

        return Map.of(
                "farmer", farmer,
                "milkCollections", collections,
                "payments", payments);
    }

    // ─────────────────────────────────────────
    // MILK COLLECTION
    // ─────────────────────────────────────────

    @Transactional
    public List<MilkCollection> submitMilkCollection(Integer ownerId, MilkCollectionRequest req) {
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));
        Farmer farmer = farmerRepo.findById(req.getFarmerId())
                .orElseThrow(() -> AppException.notFound("Farmer not found"));

        if (!farmer.getOwner().getId().equals(ownerId)) {
            throw AppException.forbidden("Farmer does not belong to this dairy");
        }

        List<MilkCollection> saved = new ArrayList<>();

        for (MilkCollectionRequest.MilkEntry entry : req.getEntries()) {
            // Find active price for this company + cattle type on collection date
            LocalDateTime collectionDateTime = req.getCollectionDate().atStartOfDay();
            MilkPrice price = milkPriceRepo.findActivePrices(
                    owner.getCompany().getId(),
                    entry.getCattleType(),
                    collectionDateTime).stream().findFirst().orElseThrow(
                            () -> AppException.badRequest("NO_PRICE",
                                    "No active milk price found for " + entry.getCattleType() +
                                            " on " + req.getCollectionDate()));

            // amount = quantity * fat * fatPrice + quantity * snf * snfPrice
            BigDecimal amount = BigDecimal.ZERO;
            if (entry.getFat() != null) {
                amount = amount.add(entry.getQuantityLiters()
                        .multiply(entry.getFat())
                        .multiply(price.getFatPricePerKg()));
            }
            if (entry.getSnf() != null) {
                amount = amount.add(entry.getQuantityLiters()
                        .multiply(entry.getSnf())
                        .multiply(price.getSnfPricePerKg()));
            }

            MilkCollection mc = new MilkCollection();
            mc.setFarmer(farmer);
            mc.setOwner(owner);
            mc.setCompany(owner.getCompany());
            mc.setCollectionDate(req.getCollectionDate());
            mc.setSession(req.getSession());
            mc.setCattleType(entry.getCattleType());
            mc.setQuantityLiters(entry.getQuantityLiters());
            mc.setFat(entry.getFat());
            mc.setSnf(entry.getSnf());
            mc.setWaterQty(entry.getWaterQty() != null ? entry.getWaterQty() : BigDecimal.ZERO);
            mc.setPrice(price);
            mc.setAmount(amount);
            saved.add(milkCollectionRepo.save(mc));

            // Notify farmer
            notifService.saveNotification(Notification.ActorType.dairy_owner, ownerId,
                    Notification.ActorType.farmer, farmer.getId(),
                    "Milk collected: " + entry.getQuantityLiters() + "L " + entry.getCattleType() +
                            ". Amount: Rs." + amount,
                    Notification.NotifType.milk_entry);
        }

        return saved;
    }

    public List<MilkCollection> getMilkCollections(Integer ownerId, Integer farmerId,
            LocalDate date, Integer year, Integer month) {
        if (farmerId != null) {
            Farmer farmer = farmerRepo.findById(farmerId)
                    .orElseThrow(() -> AppException.notFound("Farmer not found"));
            if (!farmer.getOwner().getId().equals(ownerId)) {
                throw AppException.forbidden("Not authorized");
            }
            if (date != null) {
                return milkCollectionRepo.findByFarmerIdAndCollectionDate(farmerId, date);
            }
            return milkCollectionRepo.findByFarmerId(farmerId);
        }
        if (date != null) {
            return milkCollectionRepo.findByOwnerIdAndCollectionDate(ownerId, date);
        }
        if (year != null && month != null) {
            return milkCollectionRepo.findByOwnerAndMonth(ownerId, year, month);
        }
        return milkCollectionRepo.findByOwnerId(ownerId);
    }

    public String exportMilkCollectionsCSV(Integer ownerId, Integer year, Integer month) throws IOException {
        List<MilkCollection> collections = getMilkCollections(ownerId, null, null, year, month);

        StringWriter sw = new StringWriter();
        try (CSVPrinter printer = new CSVPrinter(sw, CSVFormat.DEFAULT.withHeader(
                "ID", "Farmer", "FarmerCode", "Date", "Session",
                "CattleType", "Quantity(L)", "Fat", "SNF", "WaterQty", "Amount"))) {
            for (MilkCollection mc : collections) {
                printer.printRecord(
                        mc.getId(),
                        mc.getFarmer().getName(),
                        mc.getFarmer().getFarmerCode(),
                        mc.getCollectionDate(),
                        mc.getSession(),
                        mc.getCattleType(),
                        mc.getQuantityLiters(),
                        mc.getFat(),
                        mc.getSnf(),
                        mc.getWaterQty(),
                        mc.getAmount());
            }
        }
        return sw.toString();
    }

    // ─────────────────────────────────────────
    // FARMER PAYMENTS
    // ─────────────────────────────────────────

    @Transactional
    public FarmerPayment recordFarmerPayment(Integer ownerId, Integer farmerId,
            LocalDate paymentDate, BigDecimal amount,
            String mode, MultipartFile proof) throws IOException {
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));
        Farmer farmer = farmerRepo.findById(farmerId)
                .orElseThrow(() -> AppException.notFound("Farmer not found"));

        String proofUrl = null;
        if (proof != null && !proof.isEmpty()) {
            proofUrl = fileUtil.saveFile(proof);
        }

        FarmerPayment payment = new FarmerPayment();
        payment.setFarmer(farmer);
        payment.setOwner(owner);
        payment.setPaymentDate(paymentDate);
        payment.setAmount(amount);
        payment.setPaymentMode(FarmerPayment.PaymentMode.valueOf(mode));
        payment.setProofUrl(proofUrl);
        FarmerPayment saved = farmerPaymentRepo.save(payment);

        notifService.saveNotification(Notification.ActorType.dairy_owner, ownerId,
                Notification.ActorType.farmer, farmerId,
                "Payment of Rs." + amount + " received via " + mode,
                Notification.NotifType.payment);

        return saved;
    }

    public List<FarmerPayment> getFarmerPayments(Integer ownerId) {
        return farmerPaymentRepo.findByOwnerId(ownerId);
    }

    // ─────────────────────────────────────────
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    public List<Notification> getNotifications(Integer ownerId) {
        return notifService.getNotifications(Notification.ActorType.dairy_owner, ownerId);
    }

    @Transactional
    public Notification markNotificationRead(Integer ownerId, Integer notificationId) {
        return notifService.markAsRead(notificationId, Notification.ActorType.dairy_owner, ownerId);
    }

    // ─────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────


    private String buildTempCode() {
        return "TMP" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
