package com.shivrajsinh.secure_expense_tracker.repository;

import com.shivrajsinh.secure_expense_tracker.model.Expense;
import com.shivrajsinh.secure_expense_tracker.model.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Existing methods
    List<Expense> findByUserId(Long userId);
    List<Expense> findByUser(User user);
    List<Expense> findByUserAndTimestampAfter(User user, LocalDateTime after);
    List<Expense> findByUserAndFraudulentTrue(User currentUser);
    List<Expense> findByUserAndDate(User currentUser, LocalDate today);
    List<Expense> findByUserAndDateAfter(User user, LocalDate date);

    @Query("SELECT e.category, SUM(e.amount) FROM Expense e WHERE e.user = :user GROUP BY e.category")
    List<Object[]> findCategoryWiseTotalByUser(@Param("user") User user);

    // ✅ FIX: This new method overload allows sorting
    List<Expense> findByUser(User user, Sort sort);
}
