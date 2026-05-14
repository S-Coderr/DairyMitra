package com.dairy.controller;

import com.dairy.dto.request.*;
import com.dairy.dto.response.ApiResponse;
import com.dairy.dto.response.LoginResponse;
import com.dairy.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;//false

@RestController
@CrossOrigin(origins = "http://localhost:5173") // false
@RequestMapping("/api/auth")
@RequiredArgsConstructor

public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/register
     * Register any user type (farmer, dairy_owner, dairy_company_admin)
     * Goes into temp_registrations table, awaits approval
     */
    @PostMapping("/register")
    public ResponseEntity<Object> register(@Valid @RequestBody RegisterRequest req) {
        var result = authService.register(req);
        return ResponseEntity.status(201).body(result);
    }

    /**
     * POST /api/auth/login
     * Simple email/phone + password login. Returns JWT token.
     * Works for all user roles - checks each table in order.
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest req) {
        LoginResponse response = authService.login(req);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    /**
     * POST /api/auth/forgot-password
     * Verify security question+answer, then reset password
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        authService.forgotPassword(req);
        return ResponseEntity.ok(ApiResponse.ok("Password reset successful"));
    }

    /**
     * GET /api/auth/companies
     * All active dairy companies for dropdown on registration screen
     */
    @GetMapping("/companies")
    public ResponseEntity<ApiResponse<Object>> getCompanies() {
        var companies = authService.getActiveCompanies();
        return ResponseEntity.ok(ApiResponse.ok("Success", companies));
    }

    /**
     * GET /api/auth/companies/{id}/cities
     * Cities under a specific company
     */
    @GetMapping("/companies/{id}/cities")
    public ResponseEntity<ApiResponse<Object>> getCities(@PathVariable Integer id) {
        var cities = authService.getCitiesByCompany(id);
        return ResponseEntity.ok(ApiResponse.ok("Success", cities));
    }

    /**
     * GET /api/auth/companies/{id}/cities/{city}/dairies
     * Dairy owners in a specific city (for farmer registration dropdown)
     */
    @GetMapping("/companies/{id}/cities/{city}/dairies")
    public ResponseEntity<ApiResponse<Object>> getDairies(@PathVariable Integer id,
            @PathVariable String city) {
        var dairies = authService.getDairiesByCity(id, city);
        return ResponseEntity.ok(ApiResponse.ok("Success", dairies));
    }

    /**
     * GET /api/auth/companies/{id}/dairies
     * All dairy owners in a company (regardless of city)
     */
    @GetMapping("/companies/{id}/dairies")
    public ResponseEntity<ApiResponse<Object>> getDairiesByCompany(@PathVariable Integer id) {
        var dairies = authService.getDairiesByCompany(id);
        return ResponseEntity.ok(ApiResponse.ok("Success", dairies));
    }
}
