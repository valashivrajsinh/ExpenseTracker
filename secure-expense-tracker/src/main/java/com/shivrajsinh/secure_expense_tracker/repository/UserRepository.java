package com.shivrajsinh.secure_expense_tracker.repository;

import com.shivrajsinh.secure_expense_tracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    // You can add custom methods later, like:
    Optional<User> findByEmail(String email);

}
