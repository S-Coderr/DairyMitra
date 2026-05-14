package com.dairy.service;

import com.dairy.dto.request.*;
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
import java.util.stream.Collectors;
import com.dairy.dto.response.OwnerFarmerDTO;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final DairyCompanyAdminRepository adminRepo;
    private final DairyOwnerRepository ownerRepo;
    private final TempRegistrationRepository tempRepo;
    private final MilkPriceRepository milkPriceRepo;
    private final MilkCollectionRepository milkCollectionRepo;
    private final OwnerPaymentRepository ownerPaymentRepo;
    private final NotificationService notifService;
    private final FarmerRepository farmerRepo;
    private final FileUtil fileUtil;

    // ─────────────────────────────────────────
    // PROFILE UPDATE
    // ─────────────────────────────────────────

    @Transactional
    public DairyCompanyAdmin updateProfile(Integer adminId, Map<String, String> updates) {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));

        if (updates.containsKey("name"))
            admin.setName(updates.get("name"));
        if (updates.containsKey("email"))
            admin.setEmail(updates.get("email"));
        if (updates.containsKey("phone"))
            admin.setPhone(updates.get("phone"));
        if (updates.containsKey("securityQuestion"))
            admin.setSecurityQuestion(updates.get("securityQuestion"));
        if (updates.containsKey("securityAnswer"))
            admin.setSecurityAnswer(updates.get("securityAnswer").toLowerCase().trim());

        return adminRepo.save(admin);
    }

    // ─────────────────────────────────────────
    // MILK PRICES
    // ─────────────────────────────────────────

    @Transactional
    public MilkPrice setMilkPrice(Integer adminId, MilkPriceRequest req) {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));

        Integer companyId = admin.getCompany().getId();

        // Close existing active prices for same cattle type
        milkPriceRepo.findCurrentActivePrices(companyId, req.getCattleType())
                .forEach(existing -> {
                    existing.setEffectiveTo(LocalDateTime.now().minusDays(1).withHour(23).withMinute(59).withSecond(59).withNano(999999999));
                    milkPriceRepo.save(existing);
                });

        // Insert new price
        MilkPrice newPrice = new MilkPrice();
        newPrice.setCompany(admin.getCompany());
        newPrice.setCattleType(req.getCattleType());
        newPrice.setFatPricePerKg(req.getFatPrice());
        newPrice.setSnfPricePerKg(req.getSnfPrice());
        newPrice.setEffectiveFrom(LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0));
        newPrice.setSetBy(admin);

        return milkPriceRepo.save(newPrice);
    }

    public List<MilkPrice> getPriceHistory(Integer adminId) {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));
        return milkPriceRepo.findByCompanyIdOrderByEffectiveFromDesc(admin.getCompany().getId());
    }

    // ─────────────────────────────────────────
    // OWNER APPROVALS
    // ─────────────────────────────────────────

    public List<TempRegistration> getPendingOwners(Integer adminId) {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));

        return tempRepo.findByUserTypeAndStatus(
                TempRegistration.UserType.dairy_owner,
                TempRegistration.RegistrationStatus.pending).stream()
                .filter(t -> t.getCompany() != null &&
                        t.getCompany().getId().equals(admin.getCompany().getId()))
                .toList();
    }

    @Transactional
    public DairyOwner approveOwner(Integer tempId, Integer adminId) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));

        if (temp.getStatus() != TempRegistration.RegistrationStatus.pending) {
            throw AppException.badRequest("ALREADY_PROCESSED", "Already " + temp.getStatus());
        }

        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));

        String tempCode = buildTempCode();

        DairyOwner owner = new DairyOwner();
        owner.setOwnerCode(tempCode);
        owner.setName(temp.getName());
        owner.setEmail(temp.getEmail());
        owner.setPhone(temp.getPhone());
        owner.setPassword(temp.getPassword());
        owner.setSecurityQuestion(temp.getSecurityQuestion());
        owner.setSecurityAnswer(temp.getSecurityAnswer());
        owner.setCompany(admin.getCompany());
        owner.setAdmin(admin);
        owner.setDairyName(temp.getDairyName());
        owner.setCity(temp.getDairyCity() != null ? temp.getDairyCity() : temp.getCity());
        owner.setApprovedBy(admin);
        owner.setApprovedAt(LocalDateTime.now());
        DairyOwner saved = ownerRepo.save(owner);

        String ownerCode = String.format("OWN%03d%04d", admin.getCompany().getId(), saved.getId());
        saved.setOwnerCode(ownerCode);
        ownerRepo.save(saved);

        temp.setStatus(TempRegistration.RegistrationStatus.approved);
        tempRepo.save(temp);

        // Notify owner
        notifService.saveNotification(
                Notification.ActorType.dairy_company_admin, adminId,
                Notification.ActorType.dairy_owner, saved.getId(),
                "Your registration as Dairy Owner has been approved. Your owner code is: " + ownerCode,
                Notification.NotifType.approval);

        return saved;
    }

    @Transactional
    public void rejectOwner(Integer tempId, String reason) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));
        temp.setStatus(TempRegistration.RegistrationStatus.rejected);
        temp.setRejectionReason(reason);
        tempRepo.save(temp);
    }

    @Transactional
    public void deactivateOwner(Integer ownerId, Integer adminId) {
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));

        if (!owner.getAdmin().getId().equals(adminId)) {
            throw AppException.forbidden("Not authorized to deactivate this owner");
        }
        owner.setIsActive(false);
        ownerRepo.save(owner);
    }

    public List<OwnerFarmerDTO> getOwnersWithFarmers(Integer adminId) {
        List<DairyOwner> owners = ownerRepo.findByAdminIdAndIsActiveTrue(adminId);
        List<OwnerFarmerDTO> result = new ArrayList<>();

        for (DairyOwner owner : owners) {
            List<Farmer> farmers = farmerRepo.findByOwnerIdAndIsActiveTrue(owner.getId());
            List<OwnerFarmerDTO.FarmerSummaryDTO> farmerSummaries = farmers.stream()
                    .map(f -> new OwnerFarmerDTO.FarmerSummaryDTO(f.getId(), f.getName(), f.getFarmerCode()))
                    .collect(Collectors.toList());

            result.add(new OwnerFarmerDTO(
                    owner.getId(),
                    owner.getName(),
                    owner.getOwnerCode(),
                    owner.getDairyName(),
                    farmerSummaries
            ));
        }
        return result;
    }

    // ─────────────────────────────────────────
    // OWNER PAYMENTS
    // ─────────────────────────────────────────

    @Transactional
    public OwnerPayment recordOwnerPayment(Integer adminId, Integer ownerId,
            java.time.LocalDate paymentDate,
            BigDecimal amount, String mode,
            MultipartFile proof) throws IOException {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));
        DairyOwner owner = ownerRepo.findById(ownerId)
                .orElseThrow(() -> AppException.notFound("Owner not found"));

        String proofUrl = null;
        if (proof != null && !proof.isEmpty()) {
            proofUrl = fileUtil.saveFile(proof);
        }

        OwnerPayment payment = new OwnerPayment();
        payment.setAdmin(admin);
        payment.setOwner(owner);
        payment.setPaymentDate(paymentDate);
        payment.setAmount(amount);
        payment.setPaymentMode(FarmerPayment.PaymentMode.valueOf(mode));
        payment.setProofUrl(proofUrl);
        OwnerPayment saved = ownerPaymentRepo.save(payment);

        notifService.saveNotification(Notification.ActorType.dairy_company_admin, adminId,
                Notification.ActorType.dairy_owner, ownerId,
                "Payment of Rs." + amount + " received via " + mode,
                Notification.NotifType.payment);

        return saved;
    }

    // ─────────────────────────────────────────
    // MILK COLLECTIONS VIEW
    // ─────────────────────────────────────────

    public List<MilkCollection> getMilkCollections(Integer adminId,
            Integer year, Integer month,
            Integer ownerId,
            LocalDate date,
            String city) {
        DairyCompanyAdmin admin = adminRepo.findById(adminId)
                .orElseThrow(() -> AppException.notFound("Admin not found"));
        Integer companyId = admin.getCompany().getId();

        List<MilkCollection> base;
        if (date != null) {
            base = milkCollectionRepo.findByCompanyAndDate(companyId, date);
        } else if (year != null && month != null) {
            base = milkCollectionRepo.findByCompanyAndMonth(companyId, year, month);
        } else {
            base = milkCollectionRepo.findByCompanyId(companyId);
        }

        if (ownerId != null) {
            base = base.stream()
                    .filter(mc -> mc.getOwner() != null && ownerId.equals(mc.getOwner().getId()))
                    .toList();
        }

        if (city != null && !city.isBlank()) {
            base = base.stream()
                    .filter(mc -> mc.getOwner() != null && mc.getOwner().getCity() != null &&
                            mc.getOwner().getCity().equalsIgnoreCase(city))
                    .toList();
        }

        return base;
    }

    public String exportMilkCollectionsCSV(Integer adminId, Integer year, Integer month,
            Integer ownerId, LocalDate date, String city) throws IOException {
        List<MilkCollection> collections = getMilkCollections(adminId, year, month, ownerId, date, city);

        StringWriter sw = new StringWriter();
        try (CSVPrinter printer = new CSVPrinter(sw, CSVFormat.DEFAULT.withHeader(
                "ID", "Farmer", "FarmerCode", "Owner", "Date", "Session",
                "CattleType", "Quantity(L)", "Fat", "SNF", "WaterQty", "Amount"))) {
            for (MilkCollection mc : collections) {
                printer.printRecord(
                        mc.getId(),
                        mc.getFarmer().getName(),
                        mc.getFarmer().getFarmerCode(),
                        mc.getOwner().getName(),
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
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    public List<Notification> getNotifications(Integer adminId) {
        return notifService.getNotifications(Notification.ActorType.dairy_company_admin, adminId);
    }

    @Transactional
    public Notification markNotificationRead(Integer adminId, Integer notificationId) {
        return notifService.markAsRead(notificationId, Notification.ActorType.dairy_company_admin, adminId);
    }

    // ─────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────


    private String buildTempCode() {
        return "TMP" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
