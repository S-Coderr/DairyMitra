package com.dairy.controller;

import com.dairy.dto.response.ApiResponse;
import com.dairy.service.FarmerService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/farmer")
@RequiredArgsConstructor
public class FarmerController {

    private final FarmerService farmerService;

    // ─────────────────────────────────────────
    // PROFILE
    // ─────────────────────────────────────────

    /**
     * PUT /api/farmer/profile
     * Update farmer profile (name, email, phone, securityQuestion, securityAnswer)
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Object>> updateProfile(
            @RequestBody Map<String, String> updates,
            HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var farmer = farmerService.updateProfile(farmerId, updates);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", farmer));
    }

    // ─────────────────────────────────────────
    // MILK COLLECTIONS
    // ─────────────────────────────────────────

    /**
     * GET /api/farmer/milk-collections
     * View own milk collection history.
     * Filters: ?date=2025-08-10 OR ?year=2025&month=8 OR ?cattleType=cow
     * Optional: ?fat=4.2&snf=8.5&quantity=12.5
     */
    @GetMapping("/milk-collections")
    public ResponseEntity<ApiResponse<Object>> getMilkCollections(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) String cattleType,
            @RequestParam(required = false) java.math.BigDecimal fat,
            @RequestParam(required = false) java.math.BigDecimal snf,
            @RequestParam(required = false) java.math.BigDecimal quantity,
            HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var collections = farmerService.getMilkCollections(farmerId, date, year, month, cattleType, fat, snf, quantity);
        return ResponseEntity.ok(ApiResponse.ok("Success", collections));
    }

    // ─────────────────────────────────────────
    // PAYMENTS
    // ─────────────────────────────────────────

    /**
     * GET /api/farmer/payments
     * View all payments received from the dairy owner
     */
    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<Object>> getPayments(HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var payments = farmerService.getPayments(farmerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", payments));
    }

    @GetMapping("/payment-summary")
    public ResponseEntity<ApiResponse<Object>> getPaymentSummary(HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var summary = farmerService.getPaymentSummary(farmerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", summary));
    }

    // ─────────────────────────────────────────
    // MILK PRICES
    // ─────────────────────────────────────────

    /**
     * GET /api/farmer/prices
     * View current and historical milk prices for own company
     */
    @GetMapping("/prices")
    public ResponseEntity<ApiResponse<Object>> getPrices(HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var prices = farmerService.getPrices(farmerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", prices));
    }

    // ─────────────────────────────────────────
    // NOTIFICATIONS
    // ─────────────────────────────────────────

    /**
     * GET /api/farmer/notifications
     * All notifications for this farmer (approval, payments, milk entries)
     */
    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<Object>> getNotifications(HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var notifs = farmerService.getNotifications(farmerId);
        return ResponseEntity.ok(ApiResponse.ok("Success", notifs));
    }

    /**
     * PUT /api/farmer/notifications/{id}/read
     * Mark notification as read
     */
    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<ApiResponse<Object>> markNotificationRead(
            @PathVariable Integer id,
            HttpServletRequest request) {
        Integer farmerId = (Integer) request.getAttribute("userId");
        var notif = farmerService.markNotificationRead(farmerId, id);
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", notif));
    }
}
