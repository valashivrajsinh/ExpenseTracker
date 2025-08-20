package com.shivrajsinh.secure_expense_tracker.config;

import com.shivrajsinh.secure_expense_tracker.repository.UserRepository;
import com.shivrajsinh.secure_expense_tracker.service.JwtUtil;
import com.shivrajsinh.secure_expense_tracker.model.User;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public JwtAuthFilter(JwtUtil jwtUtil, UserRepository userRepository) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // Development mode has been disabled
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String jwt = authHeader.substring(7);

            // Normal JWT validation for production
            String userEmail = null;
            try {
                userEmail = jwtUtil.extractEmail(jwt);
                System.out.println("🔑 Extracted JWT: " + jwt);
                System.out.println("📧 Extracted email: " + userEmail);
            } catch (Exception e) {
                System.out.println("❌ Error extracting email from token: " + e.getMessage());
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Invalid token format");
                return;
            }

            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                Optional<User> userOptional = userRepository.findByEmail(userEmail);

                if (userOptional.isEmpty()) {
                    System.out.println("❌ User not found for email: " + userEmail);
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.getWriter().write("User not found");
                    return;
                }

                User user = userOptional.get();

                if (jwtUtil.isTokenValid(jwt, userEmail)) {
                    UsernamePasswordAuthenticationToken token =
                            new UsernamePasswordAuthenticationToken(
                                    user,
                                    null,
                                    user.getAuthorities() // ✅ Uses the UserDetails interface implementation
                            );

                    token.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(token);

                    System.out.println("✅ Authenticated user: " + user.getEmail());
                } else {
                    System.out.println("❌ Invalid token for: " + userEmail);
                    System.out.println("🔐 Raw Authorization header: " + authHeader);
                    System.out.println("🔍 JWT after strip: " + jwt);

                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.getWriter().write("Invalid token");
                    return;
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}
