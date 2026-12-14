package com.example.loopcart.dto;

import lombok.Data;

@Data
public class UpdateCartRequest {
    private Long productId;
    private Integer quantity;
}