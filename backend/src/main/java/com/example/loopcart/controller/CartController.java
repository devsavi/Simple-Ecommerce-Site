package com.example.loopcart.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.loopcart.dto.AddToCartRequest;
import com.example.loopcart.dto.CartItemResponse;
import com.example.loopcart.dto.UpdateCartRequest;
import com.example.loopcart.service.CartService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/Cart")
@SecurityRequirement(name = "bearer-key")
@Tag(name = "Cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @Operation(summary = "Add Item to Cart", description = "Add a product to the user's cart")
    @PostMapping("/AddItem")
    public ResponseEntity<String> addToCart(@RequestBody AddToCartRequest request) {
        String username = getCurrentUsername();
        String result = cartService.addToCart(username, request.getProductId(), request.getQuantity());
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Update Cart Item", description = "Update the quantity of a product in the cart")
    @PatchMapping("/UpdateItem")
    public ResponseEntity<String> updateCartItem(@RequestBody UpdateCartRequest request) {
        String username = getCurrentUsername();
        String result = cartService.updateCartItem(username, request.getProductId(), request.getQuantity());
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Remove Item from Cart", description = "Remove a product from the cart")
    @DeleteMapping("/RemoveItem/{productId}")
    public ResponseEntity<String> removeFromCart(@PathVariable Long productId) {
        String username = getCurrentUsername();
        String result = cartService.removeFromCart(username, productId);
        return ResponseEntity.ok(result);
    }

    @Operation(summary = "Get Cart Items", description = "Get all items in the user's cart")
    @GetMapping("/Items")
    public ResponseEntity<List<CartItemResponse>> getCartItems() {
        String username = getCurrentUsername();
        List<CartItemResponse> items = cartService.getCartItems(username);
        return ResponseEntity.ok(items);
    }

    @Operation(summary = "Clear Cart", description = "Remove all items from the cart")
    @DeleteMapping("/Clear")
    public ResponseEntity<String> clearCart() {
        String username = getCurrentUsername();
        String result = cartService.clearCart(username);
        return ResponseEntity.ok(result);
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}