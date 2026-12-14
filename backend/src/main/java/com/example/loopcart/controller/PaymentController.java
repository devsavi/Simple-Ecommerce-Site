package com.example.loopcart.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.loopcart.dto.PaymentRequest;
import com.example.loopcart.dto.PaymentResponse;
import com.example.loopcart.service.PaymentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/Payment")
@Tag(name = "Payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Operation(summary = "Process Payment", description = "Process payment for an order")
    @PostMapping("/Process")
    public ResponseEntity<String> processPayment(@RequestBody PaymentRequest request) {
        String username = getCurrentUsername();
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        String result = paymentService.processPayment(username, request);
        if (result.startsWith("Payment processed successfully")) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Operation(summary = "Get User Payments", description = "Get all payments for the authenticated user")
    @GetMapping("/Payments")
    public ResponseEntity<List<PaymentResponse>> getUserPayments() {
        String username = getCurrentUsername();
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        List<PaymentResponse> payments = paymentService.getUserPayments(username);
        return ResponseEntity.ok(payments);
    }

    @Operation(summary = "Get Payment by ID", description = "Get detailed information about a specific payment")
    @GetMapping("/Payments/{paymentId}")
    public ResponseEntity<PaymentResponse> getPaymentById(@PathVariable Long paymentId) {
        String username = getCurrentUsername();
        if (username == null) {
            return ResponseEntity.status(401).build();
        }
        PaymentResponse payment = paymentService.getPaymentById(username, paymentId);
        if (payment == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(payment);
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}