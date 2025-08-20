package com.shivrajsinh.secure_expense_tracker.controller;

import com.shivrajsinh.secure_expense_tracker.dto.ExpenseAnalyticsDTO;
import com.shivrajsinh.secure_expense_tracker.dto.ExpenseStatistics;
import com.shivrajsinh.secure_expense_tracker.model.Expense;
import com.shivrajsinh.secure_expense_tracker.model.User;
import com.shivrajsinh.secure_expense_tracker.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class ExpenseController {

    @Autowired
    private ExpenseRepository expenseRepository;

    // ... getMyExpenses, createExpense, and other GET methods remain the same ...
    @GetMapping
    public List<Expense> getMyExpenses(@RequestParam(required = false) String sortBy) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        if ("date".equalsIgnoreCase(sortBy)) {
            return expenseRepository.findByUser(currentUser, Sort.by(Sort.Direction.DESC, "date"));
        }
        return expenseRepository.findByUser(currentUser);
    }

    @PostMapping
    public Expense createExpense(@RequestBody Expense expense) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        expense.setUser(currentUser);
        if (isFraudulent(currentUser, expense)) {
            expense.setFraudulent(true);
        }
        return expenseRepository.save(expense);
    }

    // ✅ FIX: This new method handles deleting an expense
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long id) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        // Find the expense and ensure it belongs to the current user
        return expenseRepository.findById(id)
                .map(expense -> {
                    if (!expense.getUser().getId().equals(currentUser.getId())) {
                        // If the expense does not belong to the user, return Forbidden
                        return ResponseEntity.status(403).body("You are not authorized to delete this expense.");
                    }
                    expenseRepository.delete(expense);
                    // Return a success response with no content
                    return ResponseEntity.noContent().build();
                })
                // If the expense is not found, return Not Found
                .orElse(ResponseEntity.notFound().build());
    }

    // Fraud report endpoint - enhanced with risk levels and fraud reasons
    @GetMapping("/fraud-report")
    public ResponseEntity<?> getFraudulentExpenses() {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Expense> fraudulentExpenses = expenseRepository.findByUserAndFraudulentTrue(currentUser);
        
        // Enhance each expense with risk level and reason
        List<Map<String, Object>> enhancedExpenses = fraudulentExpenses.stream().map(expense -> {
            Map<String, Object> enhancedExpense = new java.util.HashMap<>();
            enhancedExpense.put("id", expense.getId());
            enhancedExpense.put("description", expense.getDescription());
            enhancedExpense.put("amount", expense.getAmount());
            enhancedExpense.put("category", expense.getCategory());
            enhancedExpense.put("date", expense.getDate());
            enhancedExpense.put("fraudulent", expense.isFraudulent());
            
            // Determine risk level based on amount
            String riskLevel;
            String reason;
            if (expense.getAmount() > 5000) {
                riskLevel = "high";
                reason = "Unusually large transaction amount";
            } else if (expense.getAmount() > 1000) {
                riskLevel = "medium";
                reason = "Transaction amount exceeds typical spending pattern";
            } else {
                riskLevel = "low";
                reason = "Multiple transactions in short time period";
            }
            
            enhancedExpense.put("risk", riskLevel);
            enhancedExpense.put("reason", reason);
            
            return enhancedExpense;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(enhancedExpenses);
    }
    
    // Add endpoints to handle fraud reports
    @PutMapping("/{id}/ignore-fraud")
    public ResponseEntity<?> ignoreFraudAlert(@PathVariable Long id) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return expenseRepository.findById(id)
                .map(expense -> {
                    if (!expense.getUser().getId().equals(currentUser.getId())) {
                        return ResponseEntity.status(403).body("Not authorized to update this expense");
                    }
                    
                    // Mark as not fraudulent and save
                    expense.setFraudulent(false);
                    expenseRepository.save(expense);
                    
                    return ResponseEntity.ok("Fraud alert ignored");
                })
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}/confirm-fraud")
    public ResponseEntity<?> confirmFraud(@PathVariable Long id) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return expenseRepository.findById(id)
                .map(expense -> {
                    if (!expense.getUser().getId().equals(currentUser.getId())) {
                        return ResponseEntity.status(403).body("Not authorized to update this expense");
                    }
                    
                    // Here you would typically implement additional fraud handling
                    // For now, we'll just mark it as confirmed and delete the expense
                    expenseRepository.delete(expense);
                    
                    return ResponseEntity.ok("Fraud reported and transaction removed");
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/statistics")
    public ResponseEntity<?> getStatistics() {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Expense> all = expenseRepository.findByUser(currentUser);

        // Basic statistics
        long totalExpenses = all.size();
        double totalAmount = all.stream().mapToDouble(Expense::getAmount).sum();
        long potentialFraudCount = all.stream().filter(Expense::isFraudulent).count();
        
        // Calculate monthly total (current month)
        LocalDate now = LocalDate.now();
        LocalDate firstDayOfMonth = now.withDayOfMonth(1);
        double monthlyTotal = all.stream()
                .filter(e -> !e.getDate().isBefore(firstDayOfMonth))
                .mapToDouble(Expense::getAmount)
                .sum();
        
        // Get recent expenses (last 5)
        List<Expense> recentExpenses = all.stream()
                .sorted((e1, e2) -> e2.getDate().compareTo(e1.getDate()))
                .limit(5)
                .collect(Collectors.toList());
        
        // Category totals
        Map<String, Double> categoryTotals = all.stream()
                .collect(Collectors.groupingBy(
                        Expense::getCategory,
                        Collectors.summingDouble(Expense::getAmount)
                ));
        
        // Generate trend data for last 6 months
        Map<String, Object> trendData = new HashMap<>();
        List<String> labels = new ArrayList<>();
        List<Double> amounts = new ArrayList<>();
        
        LocalDate sixMonthsAgo = now.minusMonths(5).withDayOfMonth(1);
        
        for (int i = 0; i < 6; i++) {
            LocalDate monthStart = sixMonthsAgo.plusMonths(i);
            LocalDate monthEnd = monthStart.plusMonths(1).minusDays(1);
            
            String monthName = monthStart.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            labels.add(monthName);
            
            double monthAmount = all.stream()
                    .filter(e -> !e.getDate().isBefore(monthStart) && !e.getDate().isAfter(monthEnd))
                    .mapToDouble(Expense::getAmount)
                    .sum();
            amounts.add(monthAmount);
        }
        
        trendData.put("labels", labels);
        trendData.put("amounts", amounts);
        
        // Build the complete response
        Map<String, Object> response = new HashMap<>();
        response.put("totalExpenses", totalExpenses);
        response.put("totalAmount", totalAmount);
        response.put("monthlyTotal", monthlyTotal);
        response.put("potentialFraudCount", potentialFraudCount);
        response.put("recentExpenses", recentExpenses);
        response.put("categoryTotals", categoryTotals);
        response.put("trendData", trendData);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/analytics")
    public ExpenseAnalyticsDTO getAnalytics(@RequestParam String timeRange) {
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        LocalDate now = LocalDate.now();
        LocalDate startDate;

        switch (timeRange) {
            case "year":
                startDate = now.withDayOfYear(1);
                break;
            case "month":
                startDate = now.withDayOfMonth(1);
                break;
            default: // "all"
                startDate = LocalDate.of(1970, 1, 1);
                break;
        }

        List<Expense> filteredExpenses = expenseRepository.findByUserAndDateAfter(currentUser, startDate);

        double totalExpenses = filteredExpenses.stream().mapToDouble(Expense::getAmount).sum();

        Map<String, Double> categoryTotals = filteredExpenses.stream()
                .collect(Collectors.groupingBy(
                        Expense::getCategory,
                        Collectors.summingDouble(Expense::getAmount)
                ));

        Map<String, Double> monthlyTotals = filteredExpenses.stream()
                .collect(Collectors.groupingBy(
                        expense -> expense.getDate().getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH),
                        java.util.TreeMap::new, // Sorts the map by month
                        Collectors.summingDouble(Expense::getAmount)
                ));

        return new ExpenseAnalyticsDTO(filteredExpenses, categoryTotals, monthlyTotals, totalExpenses);
    }

    private boolean isFraudulent(User user, Expense newExpense) {
        if (newExpense.getAmount() > 10000) {
            return true;
        }

        LocalDateTime oneMinuteAgo = LocalDateTime.now().minusMinutes(1);
        List<Expense> recentExpenses = expenseRepository
                .findByUserAndTimestampAfter(user, oneMinuteAgo);

        return recentExpenses.size() >= 5;
    }
}
