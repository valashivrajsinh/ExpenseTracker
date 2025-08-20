package com.shivrajsinh.secure_expense_tracker.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;



@Getter
@Setter
@NoArgsConstructor
@Entity
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String category;

    private double amount;

    private LocalDate date;

    private String description;

    @Column(name = "is_fraudulent")
    @JsonProperty("fraudulent") // ✅ correct mapping to JSON field
    private boolean fraudulent = false;

    private LocalDateTime timestamp;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @PrePersist
    protected void onCreate() {
        this.timestamp = LocalDateTime.now(); // ✅ sets timestamp for fraud logic
        if (this.date == null) {
            this.date = LocalDate.now(); // ✅ default date if not sent from frontend
        }
    }
}
