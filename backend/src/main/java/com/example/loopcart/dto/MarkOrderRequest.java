package com.example.loopcart.dto;

public class MarkOrderRequest {
    private Long orderId;

    // Constructors
    public MarkOrderRequest() {}

    public MarkOrderRequest(Long orderId) {
        this.orderId = orderId;
    }

    // Getters and Setters
    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }
}