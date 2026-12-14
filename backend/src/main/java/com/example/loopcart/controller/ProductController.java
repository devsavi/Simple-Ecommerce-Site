package com.example.loopcart.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.loopcart.model.Product;
import com.example.loopcart.service.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@Tag(name = "Products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Tag(name = "Products")
    @Operation(summary = "Get Products", description = "Get products by id, name, or category")
    @GetMapping("/Products")
    public ResponseEntity<List<Product>> getProducts(@RequestParam(required = false) Long id, @RequestParam(required = false) String name, @RequestParam(required = false) String category) {
        List<Product> products = productService.getProducts(id, name, category);
        return ResponseEntity.ok(products);
    }
}