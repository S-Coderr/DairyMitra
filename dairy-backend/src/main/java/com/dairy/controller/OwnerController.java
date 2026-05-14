package com.dairy.controller;

import com.dairy.dto.request.*;
import com.dairy.dto.response.ApiResponse;
import com.dairy.entity.MilkCollection;
import com.dairy.service.OwnerService;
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
@RequestMapping("/api/owner")
@RequiredArgsConstructor
public class OwnerController {

    private final OwnerService ownerService;

    // ─────────────────────────────────────────
    // PROFILE
    // ─────────────────────────────────────────

    /**
     * PUT /api/owner/profile
     * Update owner profile (name, email, phone, securityQuestion, securityAnswer)
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Object>> updateProfile(
            @RequestBody Map<String, String> updates,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var owner = ownerService.updateProfile(ownerId, updates);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", owner));
    }

    // ─────────────────────────────────────────
    // FARMER APPROVALS
    // ─────────────────────────────────────────

    /**
     * GET /api/owner/pending-farmers
     * Get all pending farmer registrations assigned to this owner's dairy
     */
    @GetMapping("/pending-farmers")
    public ResponseEntity<ApiResponse<Object>> getPendingFarmers(HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var pending = ownerService.getPendingFarmers(ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", pending));
    }

    /**
     * POST /api/owner/approve-farmer/{tempId}
     * Approve farmer - auto-generates farmer_code, migrates to permanent table
     */
    @PostMapping("/approve-farmer/{tempId}")
    public ResponseEntity<ApiResponse<Object>> approveFarmer(
            @PathVariable Integer tempId,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var farmer = ownerService.approveFarmer(tempId, ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Farmer approved. Code: " + farmer.getFarmerCode(), farmer));
    }

    /**
     * POST /api/owner/reject-farmer/{tempId}
     * Reject farmer registration with reason
     */
    @PostMapping("/reject-farmer/{tempId}")
    public ResponseEntity<ApiResponse<Void>> rejectFarmer(
            @PathVariable Integer tempId,
            @RequestBody RejectionRequest req) {
        ownerService.rejectFarmer(tempId, req.getReason());
        return ResponseEntity.ok(ApiResponse.ok("Farmer rejected"));
    }

    /**
     * DELETE /api/owner/farmers/{id}
     * Soft delete farmer. Fails with 400 if farmer has unpaid dues.
     */
    @DeleteMapping("/farmers/{id}")
    public ResponseEntity<ApiResponse<Void>> deactivateFarmer(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        ownerService.deactivateFarmer(id, ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Farmer deactivated"));
    }

    /**
     * GET /api/owner/farmers/search?q=nameOrCode
     * Autocomplete search farmers by name prefix or code
     */
    @GetMapping("/farmers/search")
    public ResponseEntity<Map<String, Object>> searchFarmers(
            @RequestParam String q,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var farmers = ownerService.searchFarmers(ownerId, q);
        return ResponseEntity.ok(Map.of("farmers", farmers));
    }

    /**
     * GET /api/owner/farmers
     * List farmers for this owner. Optional filter: ?active=true|false
     */
    @GetMapping("/farmers")
    public ResponseEntity<ApiResponse<Object>> getFarmers(
            @RequestParam(required = false) Boolean active,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var farmers = ownerService.getFarmers(ownerId, active);
        return ResponseEntity.ok(ApiResponse.ok("Success", farmers));
    }

    /**
     * GET /api/owner/farmers/{id}/profile
     * Full farmer profile with milk and payment history
     */
    @GetMapping("/farmers/{id}/profile")
    public ResponseEntity<ApiResponse<Object>> getFarmerProfile(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var farmer = ownerService.getFarmerProfile(id, ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", farmer));
    }

    // ─────────────────────────────────────────
    // MILK COLLECTION
    // ─────────────────────────────────────────

    /**
     * POST /api/owner/milk-collections
     * Submit milk collection entries for a farmer.
     * Handles multiple entries (cow + buffalo) in one request.
     * Auto-calculates amount using active milk price.
     */
    @PostMapping("/milk-collections")
    public ResponseEntity<Map<String, Object>> submitMilkCollection(
            @Valid @RequestBody MilkCollectionRequest req,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var collections = ownerService.submitMilkCollection(ownerId, req);
        var ids = collections.stream().map(MilkCollection::getId).toList();
        BigDecimal totalAmount = collections.stream()
                .map(MilkCollection::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ResponseEntity.status(201).body(Map.of(
                "success", true,
                "collectionIds", ids,
                "totalAmount", totalAmount,
                "message", "Collection saved. Farmer notified."));
    }

    /**
     * GET /api/owner/milk-collections
     * View milk collection data. Filters: ?farmerId=&date=&year=&month=
     */
    @GetMapping("/milk-collections")
    public ResponseEntity<ApiResponse<Object>> getMilkCollections(
            @RequestParam(required = false) Integer farmerId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var collections = ownerService.getMilkCollections(ownerId, farmerId, date, year, month);
        return ResponseEntity.ok(ApiResponse.ok("Success", collections));
    }

    /**
     * GET /api/owner/milk-collections/export
     * Export milk collection as downloadable CSV. Filters: ?year=&month=
     */
    @GetMapping("/milk-collections/export")
    public ResponseEntity<byte[]> exportMilkCollections(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            HttpServletRequest request) throws IOException {
        Integer ownerId = (Integer) request.getAttribute("userId");
        String csv = ownerService.exportMilkCollectionsCSV(ownerId, year, month);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "milk_collections.csv");
        return ResponseEntity.ok().headers(headers).body(csv.getBytes());
    }

    // ─────────────────────────────────────────
    // FARMER PAYMENTS
    // ─────────────────────────────────────────

    /**
     * POST /api/owner/farmer-payments
     * Record payment to a farmer with optional proof image.
     * Multipart: farmerId, paymentDate, amount, paymentMode, proof(file)
     */
    @PostMapping(value = "/farmer-payments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Object>> recordFarmerPayment(
            @RequestParam Integer farmerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paymentDate,
            @RequestParam BigDecimal amount,
            @RequestParam String paymentMode,
            @RequestParam(required = false) MultipartFile proof,
            HttpServletRequest request) throws IOException {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var payment = ownerService.recordFarmerPayment(ownerId, farmerId, paymentDate, amount, paymentMode, proof);
        return ResponseEntity.status(201).body(ApiResponse.ok("Payment recorded", payment));
    }

    /**
     * GET /api/owner/farmer-payments
     * View all payments made by this owner to farmers
     */
    @GetMapping("/farmer-payments")
    public ResponseEntity<ApiResponse<Object>> getFarmerPayments(HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var payments = ownerService.getFarmerPayments(ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", payments));
    }

    // ─────────────────────────────────────────
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    /**
     * GET /api/owner/notifications
     * All notifications for this dairy owner
     */
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<Object>> getNotifications(HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var notifs = ownerService.getNotifications(ownerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", notifs));
    }

    /**
     * PUT /api/owner/notifications/{id}/read
     * Mark notification as read
     */
    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Object>> markNotificationRead(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer ownerId = (Integer) request.getAttribute("userId");
        var notif = ownerService.markNotificationRead(ownerId, id);
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", notif));
    }
}
