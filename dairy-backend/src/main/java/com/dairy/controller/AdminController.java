package com.dairy.controller;

import com.dairy.dto.request.*;
import com.dairy.dto.response.ApiResponse;
import com.dairy.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // ─────────────────────────────────────────
    // PROFILE
    // ─────────────────────────────────────────

    /**
     * PUT /api/admin/profile
     * Update admin profile fields (name, email, phone, securityQuestion,
     * securityAnswer)
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Object>> updateProfile(
            @RequestBody Map<String, String> updates,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var admin = adminService.updateProfile(adminId, updates);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", admin));
    }

    // ─────────────────────────────────────────
    // MILK PRICES
    // ─────────────────────────────────────────

    /**
     * POST /api/admin/prices
     * Set new milk price. Closes current active price, inserts new one.
     * Body: { cattleType: "cow"|"buffalo", fatPrice: 5.5, snfPrice: 3.2 }
     */
    @PostMapping("/prices")
    public ResponseEntity<ApiResponse<Object>> setPrice(
            @Valid @RequestBody MilkPriceRequest req,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var price = adminService.setMilkPrice(adminId, req);
        return ResponseEntity.status(201).body(ApiResponse.ok("Milk price set successfully", price));
    }

    /**
     * GET /api/admin/prices
     * View full price history for this company
     */
    @GetMapping("/prices")
    public ResponseEntity<ApiResponse<Object>> getPriceHistory(HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var prices = adminService.getPriceHistory(adminId);
        return ResponseEntity.ok(ApiResponse.ok("Success", prices));
    }

    // ─────────────────────────────────────────
    // OWNER APPROVALS
    // ─────────────────────────────────────────

    /**
     * GET /api/admin/pending-owners
     * Get all pending dairy owner registrations for this company
     */
    @GetMapping("/pending-owners")
    public ResponseEntity<ApiResponse<Object>> getPendingOwners(HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var pending = adminService.getPendingOwners(adminId);
        return ResponseEntity.ok(ApiResponse.ok("Success", pending));
    }

    /**
     * POST /api/admin/approve-owner/{tempId}
     * Approve dairy owner - auto-generates owner_code and migrates to permanent
     * table
     */
    @PostMapping("/approve-owner/{tempId}")
    public ResponseEntity<ApiResponse<Object>> approveOwner(
            @PathVariable Integer tempId,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var owner = adminService.approveOwner(tempId, adminId);
        return ResponseEntity.ok(ApiResponse.ok("Owner approved. Code: " + owner.getOwnerCode(), owner));
    }

    /**
     * POST /api/admin/reject-owner/{tempId}
     * Reject dairy owner registration with reason
     */
    @PostMapping("/reject-owner/{tempId}")
    public ResponseEntity<ApiResponse<Void>> rejectOwner(
            @PathVariable Integer tempId,
            @RequestBody RejectionRequest req) {
        adminService.rejectOwner(tempId, req.getReason());
        return ResponseEntity.ok(ApiResponse.ok("Owner rejected"));
    }

    /**
     * DELETE /api/admin/owners/{id}
     * Soft delete - mark owner as inactive
     */
    @DeleteMapping("/owners/{id}")
    public ResponseEntity<ApiResponse<Void>> deactivateOwner(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        adminService.deactivateOwner(id, adminId);
        return ResponseEntity.ok(ApiResponse.ok("Owner deactivated"));
    }

    /**
     * GET /api/admin/owners-with-farmers
     * Get list of all operational owners and their farmers
     */
    @GetMapping("/owners-with-farmers")
    public ResponseEntity<ApiResponse<Object>> getOwnersWithFarmers(HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var data = adminService.getOwnersWithFarmers(adminId);
        return ResponseEntity.ok(ApiResponse.ok("Success", data));
    }

    // ─────────────────────────────────────────
    // OWNER PAYMENTS
    // ─────────────────────────────────────────

    /**
     * POST /api/admin/owner-payments
     * Record payment to dairy owner with optional proof image upload
     * Multipart: ownerId, paymentDate, amount, paymentMode, proof(file)
     */
    @PostMapping(value = "/owner-payments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> recordOwnerPayment(
            @RequestParam Integer ownerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paymentDate,
            @RequestParam BigDecimal amount,
            @RequestParam String paymentMode,
            @RequestParam(required = false) MultipartFile proof,
            HttpServletRequest request) throws IOException {
        Integer adminId = (Integer) request.getAttribute("userId");
        var payment = adminService.recordOwnerPayment(adminId, ownerId, paymentDate, amount, paymentMode, proof);
        return ResponseEntity.status(201).body(ApiResponse.ok("Payment recorded", payment));
    }

    // ─────────────────────────────────────────
    // MILK COLLECTIONS
    // ─────────────────────────────────────────

    /**
     * GET /api/admin/milk-collections
     * View all milk collections for this company.
     * Optional filters: ?date=2025-08-15&year=2025&month=8&ownerId=5&city=Patna
     */
    @GetMapping("/milk-collections")
    public ResponseEntity<ApiResponse<Object>> getMilkCollections(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer ownerId,
            @RequestParam(required = false) String city,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var collections = adminService.getMilkCollections(adminId, year, month, ownerId, date, city);
        return ResponseEntity.ok(ApiResponse.ok("Success", collections));
    }

    /**
     * GET /api/admin/milk-collections/export
     * Export milk collections as CSV file.
     * Optional filters: ?date=2025-08-15&year=2025&month=8&ownerId=5&city=Patna
     */
    @GetMapping("/milk-collections/export")
    public ResponseEntity<byte[]> exportMilkCollections(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer ownerId,
            @RequestParam(required = false) String city,
            HttpServletRequest request) throws IOException {
        Integer adminId = (Integer) request.getAttribute("userId");
        String csv = adminService.exportMilkCollectionsCSV(adminId, year, month, ownerId, date, city);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "milk_collections.csv");
        return ResponseEntity.ok().headers(headers).body(csv.getBytes());
    }

    // ─────────────────────────────────────────
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    /**
     * GET /api/admin/notifications
     * Get all notifications for this admin
     */
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<Object>> getNotifications(HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var notifs = adminService.getNotifications(adminId);
        return ResponseEntity.ok(ApiResponse.ok("Success", notifs));
    }

    /**
     * PUT /api/admin/notifications/{id}/read
     * Mark notification as read
     */
    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Object>> markNotificationRead(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer adminId = (Integer) request.getAttribute("userId");
        var notif = adminService.markNotificationRead(adminId, id);
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", notif));
    }
}
