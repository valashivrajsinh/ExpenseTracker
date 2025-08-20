package com.shivrajsinh.secure_expense_tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ExpenseStatistics {
    private long totalExpenses;
    private double totalAmount;
    private long fraudulentCount;
}
