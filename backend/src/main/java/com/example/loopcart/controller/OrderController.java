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

import com.example.loopcart.dto.CreateDirectOrderRequest;
import com.example.loopcart.dto.OrderDetailResponse;
import com.example.loopcart.dto.OrderResponse;
import com.example.loopcart.service.OrderService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/Order")
@SecurityRequirement(name = "bearer-key")
@Tag(name = "Order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Operation(summary = "Create Order from Cart", description = "Create an order using all items in the user's cart")
    @PostMapping("/CreateFromCart")
    public ResponseEntity<Long> createOrderFromCart() {
        String username = getCurrentUsername();
        Long orderId = orderService.createOrderFromCart(username);
        return ResponseEntity.ok(orderId);
    }

    @Operation(summary = "Create Direct Order", description = "Create an order directly with specified products and quantities")
    @PostMapping("/CreateDirect")
    public ResponseEntity<Long> createDirectOrder(@RequestBody CreateDirectOrderRequest request) {
        String username = getCurrentUsername();
        Long orderId = orderService.createDirectOrder(username, request);
        return ResponseEntity.ok(orderId);
    }

    @Operation(summary = "Get User Orders", description = "Get all orders for the authenticated user")
    @GetMapping("/Orders")
    public ResponseEntity<List<OrderResponse>> getUserOrders() {
        String username = getCurrentUsername();
        List<OrderResponse> orders = orderService.getUserOrders(username);
        return ResponseEntity.ok(orders);
    }

    @Operation(summary = "Get Order by ID", description = "Get detailed information about a specific order")
    @GetMapping("/Orders/{orderId}")
    public ResponseEntity<OrderDetailResponse> getOrderById(@PathVariable Long orderId) {
        String username = getCurrentUsername();
        OrderDetailResponse order = orderService.getOrderById(username, orderId);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(order);
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}