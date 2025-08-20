package com.shivrajsinh.secure_expense_tracker.service;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.security.Key;
import java.util.Date;

@Service
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    private Key secretKey;

    @PostConstruct
    public void init() {
        System.out.println("--- Initializing JwtUtil ---");
        try {
            byte[] keyBytes = Decoders.BASE64.decode(this.secret);
            this.secretKey = Keys.hmacShaKeyFor(keyBytes);
            System.out.println("✅ JWT Secret Key successfully loaded.");
        } catch (Exception e) {
            System.err.println("❌ ERROR: Failed to decode JWT secret key. Make sure it's a valid Base64 string. Error: " + e.getMessage());
        }
    }

    public String generateToken(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // 10 hours
                .signWith(secretKey, SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractEmail(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    public boolean isTokenValid(String token, String email) {
        try {
            // This will throw an exception if the token is invalid for any reason
            Jwts.parserBuilder().setSigningKey(secretKey).build().parseClaimsJws(token);

            String extractedEmail = extractEmail(token);
            System.out.println("🔍 Token validation check: [Extracted Email: " + extractedEmail + "] [Expected Email: " + email + "]");
            return extractedEmail.equals(email) && !isTokenExpired(token);

        } catch (SignatureException e) {
            System.err.println("❌ TOKEN_VALIDATION_ERROR: Invalid JWT signature: " + e.getMessage());
        } catch (MalformedJwtException e) {
            System.err.println("❌ TOKEN_VALIDATION_ERROR: Invalid JWT token: " + e.getMessage());
        } catch (ExpiredJwtException e) {
            System.err.println("❌ TOKEN_VALIDATION_ERROR: JWT token is expired: " + e.getMessage());
        } catch (UnsupportedJwtException e) {
            System.err.println("❌ TOKEN_VALIDATION_ERROR: JWT token is unsupported: " + e.getMessage());
        } catch (IllegalArgumentException e) {
            System.err.println("❌ TOKEN_VALIDATION_ERROR: JWT claims string is empty: " + e.getMessage());
        }
        return false;
    }

    private boolean isTokenExpired(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(secretKey)
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getExpiration()
                    .before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }
}