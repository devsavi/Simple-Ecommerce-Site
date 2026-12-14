package com.example.loopcart.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class AddProductRequest {
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stockQuantity;
    private String category;
    private String imageUrl;
}