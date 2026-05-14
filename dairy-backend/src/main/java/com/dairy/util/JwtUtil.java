package com.dairy.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private Long expiration;

    private Key getSigningKey() {
        byte[] keyBytes = secret.getBytes();
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(Integer userId, String role, Integer companyId, String emailOrPhone) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("role", role);
        claims.put("companyId", companyId);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(emailOrPhone)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public Integer getUserId(String token) {
        return (Integer) extractAllClaims(token).get("userId");
    }

    public String getRole(String token) {
        return (String) extractAllClaims(token).get("role");
    }

    public Integer getCompanyId(String token) {
        Object companyId = extractAllClaims(token).get("companyId");
        if (companyId == null) return null;
        return (Integer) companyId;
    }

    public String getSubject(String token) {
        return extractAllClaims(token).getSubject();
    }
}
