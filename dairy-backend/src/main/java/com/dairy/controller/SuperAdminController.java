package com.dairy.controller;

import com.dairy.dto.request.*;
import com.dairy.dto.response.ApiResponse;
import com.dairy.service.SuperAdminService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/super-admin")
@RequiredArgsConstructor
public class SuperAdminController {

    private final SuperAdminService superAdminService;

    // ─────────────────────────────────────────
    // COMPANY MANAGEMENT
    // ─────────────────────────────────────────

    /**
     * POST /api/super-admin/companies
     * Create a new dairy company with optional cities
     */
    @PostMapping("/companies")
    public ResponseEntity<ApiResponse<Object>> createCompany(
            @Valid @RequestBody CreateCompanyRequest req,
            HttpServletRequest request) {
        Integer superAdminId = (Integer) request.getAttribute("userId");
        var company = superAdminService.createCompany(req, superAdminId);
        return ResponseEntity.status(201).body(ApiResponse.ok("Company created", company));
    }

    /**
     * GET /api/super-admin/companies
     * List companies. Optional filter: ?active=true|false
     */
    @GetMapping("/companies")
    public ResponseEntity<ApiResponse<Object>> getCompanies(
            @RequestParam(required = false) Boolean active) {
        var companies = superAdminService.getCompanies(active);
        return ResponseEntity.ok(ApiResponse.ok("Success", companies));
    }

    /**
     * PUT /api/super-admin/companies/{id}
     * Update company name or cities
     */
    @PutMapping("/companies/{id}")
    public ResponseEntity<ApiResponse<Object>> updateCompany(
            @PathVariable Integer id,
            @RequestBody CreateCompanyRequest req) {
        var company = superAdminService.updateCompany(id, req);
        return ResponseEntity.ok(ApiResponse.ok("Company updated", company));
    }

    /**
     * DELETE /api/super-admin/companies/{id}
     * Soft delete - marks company inactive
     */
    @DeleteMapping("/companies/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCompany(@PathVariable Integer id) {
        superAdminService.deleteCompany(id);
        return ResponseEntity.ok(ApiResponse.ok("Company deactivated"));
    }

    /**
     * POST /api/super-admin/companies/{id}/subscription
     * Add a subscription period for a company
     */
    @PostMapping("/companies/{id}/subscription")
    public ResponseEntity<ApiResponse<Object>> addSubscription(
            @PathVariable Integer id,
            @Valid @RequestBody SubscriptionRequest req) {
        var sub = superAdminService.addSubscription(id, req);
        return ResponseEntity.status(201).body(ApiResponse.ok("Subscription added", sub));
    }

    /**
     * GET /api/super-admin/subscriptions
     * Get all company subscriptions
     */
    @GetMapping("/subscriptions")
    public ResponseEntity<ApiResponse<Object>> getSubscriptions() {
        var subs = superAdminService.getAllSubscriptions();
        return ResponseEntity.ok(ApiResponse.ok("Success", subs));
    }

    // ─────────────────────────────────────────
    // ADMIN APPROVALS
    // ─────────────────────────────────────────

    /**
     * GET /api/super-admin/pending-admins
     * All pending dairy company admin registrations
     */
    @GetMapping("/pending-admins")
    public ResponseEntity<ApiResponse<Object>> getPendingAdmins() {
        var pending = superAdminService.getPendingAdmins();
        return ResponseEntity.ok(ApiResponse.ok("Success", pending));
    }

    /**
     * POST /api/super-admin/approve-admin/{tempId}
     * Approve a dairy company admin - migrates from temp to permanent table
     */
    @PostMapping("/approve-admin/{tempId}")
    public ResponseEntity<ApiResponse<Object>> approveAdmin(
            @PathVariable Integer tempId,
            HttpServletRequest request) {
        Integer superAdminId = (Integer) request.getAttribute("userId");
        var admin = superAdminService.approveAdmin(tempId, superAdminId);
        return ResponseEntity.ok(ApiResponse.ok("Admin approved. Code: " + admin.getAdminCode(), admin));
    }

    /**
     * POST /api/super-admin/reject-admin/{tempId}
     * Reject a dairy company admin registration
     */
    @PostMapping("/reject-admin/{tempId}")
    public ResponseEntity<ApiResponse<Void>> rejectAdmin(
            @PathVariable Integer tempId,
            @RequestBody RejectionRequest req) {
        superAdminService.rejectAdmin(tempId, req.getReason());
        return ResponseEntity.ok(ApiResponse.ok("Admin rejected"));
    }

    // ─────────────────────────────────────────
    // STATS & VIEW
    // ─────────────────────────────────────────

    /**
     * GET /api/super-admin/stats
     * Dashboard counts: companies, admins, owners, farmers
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Object>> getStats() {
        var stats = superAdminService.getStats();
        return ResponseEntity.ok(ApiResponse.ok("Success", stats));
    }

    /**
     * GET /api/super-admin/admins
     * All active dairy company admin profiles
     */
    @GetMapping("/admins")
    public ResponseEntity<ApiResponse<Object>> getAllAdmins(
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(ApiResponse.ok("Success", superAdminService.getAllAdmins(active)));
    }

    /**
     * GET /api/super-admin/owners
     * All active dairy owner profiles
     */
    @GetMapping("/owners")
    public ResponseEntity<ApiResponse<Object>> getAllOwners(
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(ApiResponse.ok("Success", superAdminService.getAllOwners(active)));
    }

    /**
     * GET /api/super-admin/farmers
     * All active farmer profiles
     */
    @GetMapping("/farmers")
    public ResponseEntity<ApiResponse<Object>> getAllFarmers(
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(ApiResponse.ok("Success", superAdminService.getAllFarmers(active)));
    }
}
