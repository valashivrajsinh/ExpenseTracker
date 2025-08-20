package com.shivrajsinh.secure_expense_tracker.dto;

import com.shivrajsinh.secure_expense_tracker.model.Expense;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseAnalyticsDTO {
    private List<Expense> expenses;
    private Map<String, Double> categoryTotals;
    private Map<String, Double> monthlyTotals;
    private double totalExpenses;
}
