package com.example.loopcart.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.loopcart.model.OrderStatus;
import com.example.loopcart.model.Product;
import com.example.loopcart.repository.CartItemRepository;
import com.example.loopcart.repository.OrderRepository;
import com.example.loopcart.repository.ProductRepository;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    public String addProduct(String name, String description, BigDecimal price, Integer stockQuantity, String category, String imageUrl) {
        if (productRepository.findByName(name).isPresent()) {
            return "Product with this name already exists";
        }
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setPrice(price);
        product.setStockQuantity(stockQuantity);
        product.setCategory(category);
        product.setImageUrl(imageUrl);
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
        return "Product added successfully";
    }

    public String editProduct(Long productId, String name, String description, BigDecimal price, Integer stockQuantity, String category, String imageUrl, Product.Status status) {
        Optional<Product> optionalProduct = productRepository.findById(productId);
        if (optionalProduct.isEmpty()) {
            return "Product not found";
        }
        Product product = optionalProduct.get();
        if (name != null) product.setName(name);
        if (description != null) product.setDescription(description);
        if (price != null) product.setPrice(price);
        if (stockQuantity != null) product.setStockQuantity(stockQuantity);
        if (category != null) product.setCategory(category);
        if (imageUrl != null) product.setImageUrl(imageUrl);
        if (status != null) product.setStatus(status);
        product.setUpdatedAt(LocalDateTime.now());
        productRepository.save(product);
        return "Product updated successfully";
    }

    public List<Product> getProducts(Long id, String name, String category) {
        if (id != null) {
            return productRepository.findById(id).map(List::of).orElse(List.of());
        } else if (name != null) {
            return productRepository.findByNameContainingIgnoreCase(name);
        } else if (category != null) {
            return productRepository.findByCategory(category);
        } else {
            return productRepository.findAll();
        }
    }

    public String deleteProduct(Long id, String name) {
        Long productId;
        if (id != null) {
            productId = id;
            if (!productRepository.existsById(id)) {
                return "Product not found";
            }
        } else if (name != null) {
            Optional<Product> product = productRepository.findByName(name);
            if (product.isPresent()) {
                productId = product.get().getProductId();
            } else {
                return "Product not found";
            }
        } else {
            return "Provide id or name to delete";
        }

        // Check if product is in active orders
        if (orderRepository.existsByProductIdAndStatusIn(productId, List.of(OrderStatus.PENDING, OrderStatus.PROCESSING, OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED))) {
            return "Cannot delete product as it is part of active orders";
        }

        // Check if product is in any cart
        if (cartItemRepository.existsByProductProductId(productId)) {
            return "Cannot delete product as it is in a user's cart";
        }

        productRepository.deleteById(productId);
        return "Product deleted successfully";
    }
}