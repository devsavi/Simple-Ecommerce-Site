package com.example.loopcart.dto;

import java.math.BigDecimal;

import com.example.loopcart.model.Product;

import lombok.Data;

@Data
public class EditProductRequest {
    private Long productId;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stockQuantity;
    private String category;
    private String imageUrl;
    private Product.Status status;
}