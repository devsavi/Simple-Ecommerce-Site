package com.example.loopcart.dto;

import java.util.List;

public class CreateDirectOrderRequest {
    private List<OrderItemRequest> items;

    // Constructors
    public CreateDirectOrderRequest() {}

    public CreateDirectOrderRequest(List<OrderItemRequest> items) {
        this.items = items;
    }

    // Getters and Setters
    public List<OrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<OrderItemRequest> items) {
        this.items = items;
    }
}