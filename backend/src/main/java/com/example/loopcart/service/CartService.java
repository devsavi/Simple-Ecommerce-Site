package com.example.loopcart.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.loopcart.dto.CartItemResponse;
import com.example.loopcart.model.Cart;
import com.example.loopcart.model.CartItem;
import com.example.loopcart.model.Product;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.CartItemRepository;
import com.example.loopcart.repository.CartRepository;
import com.example.loopcart.repository.ProductRepository;
import com.example.loopcart.repository.UserRepository;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public String addToCart(String username, Long productId, Integer quantity) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return "User not found";
        }

        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty()) {
            return "Product not found";
        }
        Product product = productOpt.get();

        // Get or create cart
        Cart cart = cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUser(user);
            newCart.setCreatedAt(LocalDateTime.now());
            newCart.setUpdatedAt(LocalDateTime.now());
            return cartRepository.save(newCart);
        });

        // Check if item already in cart
        Optional<CartItem> existingItem = cartItemRepository.findByCartAndProduct(cart, product);
        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + quantity);
            item.setUpdatedAt(LocalDateTime.now());
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(quantity);
            newItem.setPrice(product.getPrice());
            newItem.setCreatedAt(LocalDateTime.now());
            newItem.setUpdatedAt(LocalDateTime.now());
            cartItemRepository.save(newItem);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return "Item added to cart";
    }

    @Transactional
    public String updateCartItem(String username, Long productId, Integer quantity) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return "User not found";
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        if (cartOpt.isEmpty()) {
            return "Cart not found";
        }
        Cart cart = cartOpt.get();

        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty()) {
            return "Product not found";
        }
        Product product = productOpt.get();

        Optional<CartItem> itemOpt = cartItemRepository.findByCartAndProduct(cart, product);
        if (itemOpt.isEmpty()) {
            return "Item not in cart";
        }
        CartItem item = itemOpt.get();
        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            item.setUpdatedAt(LocalDateTime.now());
            cartItemRepository.save(item);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return "Cart updated";
    }

    @Transactional
    public String removeFromCart(String username, Long productId) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return "User not found";
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        if (cartOpt.isEmpty()) {
            return "Cart not found";
        }
        Cart cart = cartOpt.get();

        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty()) {
            return "Product not found";
        }
        Product product = productOpt.get();

        Optional<CartItem> itemOpt = cartItemRepository.findByCartAndProduct(cart, product);
        if (itemOpt.isEmpty()) {
            return "Item not in cart";
        }
        cartItemRepository.delete(itemOpt.get());

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return "Item removed from cart";
    }

    public List<CartItemResponse> getCartItems(String username) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return List.of();
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        if (cartOpt.isEmpty()) {
            return List.of();
        }
        List<CartItem> items = cartItemRepository.findByCart(cartOpt.get());
        return items.stream().map(item -> {
            BigDecimal totalPrice = item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            return new CartItemResponse(
                item.getCartItemId(),
                item.getProduct().getProductId(),
                item.getProduct().getName(),
                item.getProduct().getDescription(),
                item.getProduct().getPrice(),
                item.getQuantity(),
                totalPrice,
                item.getProduct().getImageUrl()
            );
        }).toList();
    }

    @Transactional
    public String clearCart(String username) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return "User not found";
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        if (cartOpt.isEmpty()) {
            return "Cart not found";
        }
        Cart cart = cartOpt.get();

        cartItemRepository.deleteAll(cartItemRepository.findByCart(cart));
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return "Cart cleared";
    }
}