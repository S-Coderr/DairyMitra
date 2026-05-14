package com.dairy.service;

import com.dairy.dto.request.*;
import com.dairy.entity.*;
import com.dairy.exception.AppException;
import com.dairy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SuperAdminService {

    private final DairyCompanyRepository companyRepo;
    private final CompanyCityRepository cityRepo;
    private final CompanySubscriptionRepository subscriptionRepo;
    private final TempRegistrationRepository tempRepo;
    private final DairyCompanyAdminRepository adminRepo;
    private final DairyOwnerRepository ownerRepo;
    private final FarmerRepository farmerRepo;
    private final SuperAdminRepository superAdminRepo;
    private final NotificationService notifService;
    private final PasswordEncoder passwordEncoder;

    // ─────────────────────────────────────────
    // COMPANY MANAGEMENT
    // ─────────────────────────────────────────

    @Transactional
    public DairyCompany createCompany(CreateCompanyRequest req, Integer superAdminId) {
        if (companyRepo.existsByName(req.getName())) {
            throw AppException.badRequest("COMPANY_EXISTS", "Company with this name already exists");
        }

        SuperAdmin sa = superAdminRepo.findById(superAdminId)
                .orElseThrow(() -> AppException.notFound("Super admin not found"));

        DairyCompany company = new DairyCompany();
        company.setName(req.getName());
        company.setCreatedBy(sa);
        DairyCompany saved = companyRepo.save(company);

        if (req.getCities() != null) {
            for (CreateCompanyRequest.CityEntry ce : req.getCities()) {
                CompanyCity city = new CompanyCity();
                city.setCompany(saved);
                city.setState(ce.getState());
                city.setCity(ce.getCity());
                cityRepo.save(city);
            }
        }
        return saved;
    }

    @Transactional
    public DairyCompany updateCompany(Integer companyId, CreateCompanyRequest req) {
        DairyCompany company = companyRepo.findById(companyId)
                .orElseThrow(() -> AppException.notFound("Company not found"));

        if (req.getName() != null)
            company.setName(req.getName());
        companyRepo.save(company);

        // Replace cities if provided
        if (req.getCities() != null) {
            List<CompanyCity> existing = cityRepo.findByCompanyIdAndIsActiveTrue(companyId);
            existing.forEach(c -> c.setIsActive(false));
            cityRepo.saveAll(existing);

            for (CreateCompanyRequest.CityEntry ce : req.getCities()) {
                CompanyCity city = new CompanyCity();
                city.setCompany(company);
                city.setState(ce.getState());
                city.setCity(ce.getCity());
                cityRepo.save(city);
            }
        }
        return company;
    }

    @Transactional
    public void deleteCompany(Integer companyId) {
        DairyCompany company = companyRepo.findById(companyId)
                .orElseThrow(() -> AppException.notFound("Company not found"));
        company.setIsActive(false);
        companyRepo.save(company);
    }

    @Transactional
    public CompanySubscription addSubscription(Integer companyId, SubscriptionRequest req) {
        DairyCompany company = companyRepo.findById(companyId)
                .orElseThrow(() -> AppException.notFound("Company not found"));

        CompanySubscription sub = new CompanySubscription();
        sub.setCompany(company);
        sub.setStartDate(req.getStartDate());
        sub.setEndDate(req.getEndDate());
        sub.setAmount(req.getAmount());
        sub.setPaymentMode(req.getPaymentMode());
        sub.setTransactionRef(req.getTransactionRef());
        return subscriptionRepo.save(sub);
    }

    public List<DairyCompany> getCompanies(Boolean active) {
        if (active == null) {
            return companyRepo.findAll();
        }
        return active ? companyRepo.findByIsActiveTrue() : companyRepo.findByIsActiveFalse();
    }

    public List<CompanySubscription> getAllSubscriptions() {
        return subscriptionRepo.findAll();
    }

    // ─────────────────────────────────────────
    // APPROVAL - DAIRY COMPANY ADMIN
    // ─────────────────────────────────────────

    public List<TempRegistration> getPendingAdmins() {
        return tempRepo.findByUserTypeAndStatus(
                TempRegistration.UserType.dairy_company_admin,
                TempRegistration.RegistrationStatus.pending);
    }

    @Transactional
    public DairyCompanyAdmin approveAdmin(Integer tempId, Integer superAdminId) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));

        if (temp.getStatus() != TempRegistration.RegistrationStatus.pending) {
            throw AppException.badRequest("ALREADY_PROCESSED", "This registration is already " + temp.getStatus());
        }

        SuperAdmin superAdmin = superAdminRepo.findById(superAdminId)
                .orElseThrow(() -> AppException.notFound("Super admin not found"));

        DairyCompany company = temp.getCompany();
        if (company == null)
            throw AppException.badRequest("NO_COMPANY", "No company linked to this registration");

        String tempCode = buildTempCode();

        DairyCompanyAdmin admin = new DairyCompanyAdmin();
        admin.setAdminCode(tempCode);
        admin.setName(temp.getName());
        admin.setEmail(temp.getEmail());
        admin.setPhone(temp.getPhone());
        admin.setPassword(temp.getPassword()); // already encoded
        admin.setSecurityQuestion(temp.getSecurityQuestion());
        admin.setSecurityAnswer(temp.getSecurityAnswer());
        admin.setCompany(company);
        admin.setState(temp.getState());
        admin.setCity(temp.getCity());
        admin.setApprovedBy(superAdmin);
        admin.setApprovedAt(LocalDateTime.now());
        DairyCompanyAdmin saved = adminRepo.save(admin);

        String adminCode = String.format("ADM%03d%04d", company.getId(), saved.getId());
        saved.setAdminCode(adminCode);
        adminRepo.save(saved);

        // Update temp status
        temp.setStatus(TempRegistration.RegistrationStatus.approved);
        tempRepo.save(temp);

        // Notify admin
        notifService.saveNotification(
                Notification.ActorType.super_admin, superAdminId,
                Notification.ActorType.dairy_company_admin, saved.getId(),
                "Your registration as Dairy Company Admin has been approved. Your admin code is: " + adminCode,
                Notification.NotifType.approval);

        return saved;
    }

    @Transactional
    public void rejectAdmin(Integer tempId, String reason) {
        TempRegistration temp = tempRepo.findById(tempId)
                .orElseThrow(() -> AppException.notFound("Registration not found"));
        temp.setStatus(TempRegistration.RegistrationStatus.rejected);
        temp.setRejectionReason(reason);
        tempRepo.save(temp);
    }

    // ─────────────────────────────────────────
    // STATS & VIEW
    // ─────────────────────────────────────────

    public Map<String, Object> getStats() {
        long companiesActive = companyRepo.countByIsActiveTrue();
        long companiesInactive = companyRepo.countByIsActiveFalse();
        long adminsActive = adminRepo.countByIsActiveTrue();
        long adminsInactive = adminRepo.countByIsActiveFalse();
        long ownersActive = ownerRepo.countByIsActiveTrue();
        long ownersInactive = ownerRepo.countByIsActiveFalse();
        long farmersActive = farmerRepo.countByIsActiveTrue();
        long farmersInactive = farmerRepo.countByIsActiveFalse();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCompanies", companiesActive + companiesInactive);
        stats.put("totalAdmins", adminsActive + adminsInactive);
        stats.put("totalOwners", ownersActive + ownersInactive);
        stats.put("totalFarmers", farmersActive + farmersInactive);
        stats.put("companiesActive", companiesActive);
        stats.put("companiesInactive", companiesInactive);
        stats.put("adminsActive", adminsActive);
        stats.put("adminsInactive", adminsInactive);
        stats.put("ownersActive", ownersActive);
        stats.put("ownersInactive", ownersInactive);
        stats.put("farmersActive", farmersActive);
        stats.put("farmersInactive", farmersInactive);
        return stats;
    }

    public List<DairyCompanyAdmin> getAllAdmins(Boolean active) {
        if (active == null) {
            return adminRepo.findAll();
        }
        return active ? adminRepo.findByIsActiveTrue() : adminRepo.findByIsActiveFalse();
    }

    public List<DairyOwner> getAllOwners(Boolean active) {
        if (active == null) {
            return ownerRepo.findAll();
        }
        return active ? ownerRepo.findByIsActiveTrue() : ownerRepo.findByIsActiveFalse();
    }

    public List<Farmer> getAllFarmers(Boolean active) {
        if (active == null) {
            return farmerRepo.findAll();
        }
        return active ? farmerRepo.findByIsActiveTrue() : farmerRepo.findByIsActiveFalse();
    }

    // ─────────────────────────────────────────
    // HELPER
    // ─────────────────────────────────────────

    private String buildTempCode() {
        return "TMP" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
