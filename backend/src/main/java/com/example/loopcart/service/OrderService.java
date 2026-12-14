package com.example.loopcart.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.loopcart.dto.CreateDirectOrderRequest;
import com.example.loopcart.dto.OrderDetailResponse;
import com.example.loopcart.dto.OrderItemResponse;
import com.example.loopcart.dto.OrderResponse;
import com.example.loopcart.model.Cart;
import com.example.loopcart.model.CartItem;
import com.example.loopcart.model.Order;
import com.example.loopcart.model.OrderItem;
import com.example.loopcart.model.Product;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.CartItemRepository;
import com.example.loopcart.repository.CartRepository;
import com.example.loopcart.repository.OrderItemRepository;
import com.example.loopcart.repository.OrderRepository;
import com.example.loopcart.repository.ProductRepository;
import com.example.loopcart.repository.UserRepository;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Long createOrderFromCart(String username) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            throw new RuntimeException("User not found");
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        if (cartOpt.isEmpty()) {
            throw new RuntimeException("Cart not found");
        }

        Cart cart = cartOpt.get();
        List<CartItem> cartItems = cartItemRepository.findByCart(cart);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Create order
        Order order = new Order();
        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = cartItems.stream().map(cartItem -> {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getPrice());
            BigDecimal itemTotal = cartItem.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            orderItem.setTotalPrice(itemTotal);
            return orderItem;
        }).collect(Collectors.toList());

        for (OrderItem item : orderItems) {
            totalAmount = totalAmount.add(item.getTotalPrice());
        }
        order.setTotalAmount(totalAmount);
        order.setOrderItems(orderItems);

        orderRepository.save(order);

        // Clear cart
        cartItemRepository.deleteAll(cartItems);
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);

        return order.getOrderId();
    }

    @Transactional
    public Long createDirectOrder(String username, CreateDirectOrderRequest request) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("No items provided");
        }

        // Create order
        Order order = new Order();
        order.setUser(user);
        order.setOrderDate(LocalDateTime.now());
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = request.getItems().stream().map(itemRequest -> {
            Optional<Product> productOpt = productRepository.findById(itemRequest.getProductId());
            if (productOpt.isEmpty()) {
                throw new RuntimeException("Product not found: " + itemRequest.getProductId());
            }
            Product product = productOpt.get();

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(product.getPrice());
            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            orderItem.setTotalPrice(itemTotal);
            return orderItem;
        }).collect(Collectors.toList());

        for (OrderItem item : orderItems) {
            totalAmount = totalAmount.add(item.getTotalPrice());
        }
        order.setTotalAmount(totalAmount);
        order.setOrderItems(orderItems);

        orderRepository.save(order);

        return order.getOrderId();
    }

    public List<OrderResponse> getUserOrders(String username) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return List.of();
        }

        List<Order> orders = orderRepository.findByUser(user);
        return orders.stream().map(order -> {
            List<OrderItemResponse> items = order.getOrderItems().stream().map(orderItem -> {
                return new OrderItemResponse(
                    orderItem.getProduct().getProductId(),
                    orderItem.getProduct().getName(),
                    orderItem.getProduct().getDescription(),
                    orderItem.getPrice(),
                    orderItem.getQuantity(),
                    orderItem.getTotalPrice()
                );
            }).collect(Collectors.toList());

            return new OrderResponse(
                order.getOrderId(),
                order.getOrderDate(),
                order.getTotalAmount(),
                order.getStatus(),
                items
            );
        }).collect(Collectors.toList());
    }

    public OrderDetailResponse getOrderById(String username, Long orderId) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return null;
        }

        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty() || !orderOpt.get().getUser().getUserId().equals(user.getUserId())) {
            return null;
        }

        Order order = orderOpt.get();
        List<OrderItemResponse> items = order.getOrderItems().stream().map(orderItem -> {
            return new OrderItemResponse(
                orderItem.getProduct().getProductId(),
                orderItem.getProduct().getName(),
                orderItem.getProduct().getDescription(),
                orderItem.getPrice(),
                orderItem.getQuantity(),
                orderItem.getTotalPrice()
            );
        }).collect(Collectors.toList());

        return new OrderDetailResponse(
            order.getOrderId(),
            order.getOrderDate(),
            order.getTotalAmount(),
            order.getStatus(),
            items
        );
    }
}