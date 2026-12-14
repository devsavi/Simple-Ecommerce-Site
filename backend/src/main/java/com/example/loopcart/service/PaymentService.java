package com.example.loopcart.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.loopcart.dto.PaymentRequest;
import com.example.loopcart.dto.PaymentResponse;
import com.example.loopcart.model.Order;
import com.example.loopcart.model.OrderItem;
import com.example.loopcart.model.OrderStatus;
import com.example.loopcart.model.Payment;
import com.example.loopcart.model.PaymentStatus;
import com.example.loopcart.model.Product;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.OrderRepository;
import com.example.loopcart.repository.PaymentRepository;
import com.example.loopcart.repository.ProductRepository;
import com.example.loopcart.repository.UserRepository;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public String processPayment(String username, PaymentRequest request) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return "User not found";
        }

        Optional<Order> orderOpt = orderRepository.findByIdWithItems(request.getOrderId());
        if (orderOpt.isEmpty()) {
            return "Order not found";
        }

        Order order = orderOpt.get();
        if (!order.getUser().getUserId().equals(user.getUserId())) {
            return "Unauthorized access to order";
        }

        if (!order.getStatus().equals(OrderStatus.PENDING)) {
            return "Order is not in pending status";
        }

        // Validate payment amount (must be at least the order total)
        if (request.getAmount().compareTo(order.getTotalAmount()) < 0) {
            return "Payment amount must be at least the order total of " + order.getTotalAmount();
        }

        // Check if payment already exists for this order
        List<Payment> existingPayments = paymentRepository.findByOrder(order);
        if (!existingPayments.isEmpty()) {
            return "Payment already exists for this order";
        }

        // Check stock availability
        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            if (product.getStockQuantity() < item.getQuantity()) {
                return "Insufficient stock for product: " + product.getName();
            }
        }

        // Create payment
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setAmount(request.getAmount());
        payment.setPaymentDate(LocalDateTime.now());
        payment.setPaymentStatus(PaymentStatus.COMPLETED); // In real app, this would be processed by payment gateway
        payment.setShippingFullName(request.getFullName());
        payment.setShippingAddress(request.getAddress());
        payment.setShippingCity(request.getCity());
        payment.setShippingProvince(request.getProvince());
        payment.setShippingZipCode(request.getZipCode());
        payment.setCreatedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());

        paymentRepository.save(payment);

        // Update order total to include shipping if applicable
        order.setTotalAmount(request.getAmount());
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        // Update order status
        order.setStatus(OrderStatus.PROCESSING);

        // Reduce stock
        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            productRepository.save(product);
        }

        // Update order status to CONFIRMED
        order.setStatus(OrderStatus.CONFIRMED);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        return "Payment processed successfully with ID: " + payment.getPaymentId();
    }

    public List<PaymentResponse> getUserPayments(String username) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return List.of();
        }

        List<Order> userOrders = orderRepository.findByUser(user);
        return userOrders.stream()
            .flatMap(order -> paymentRepository.findByOrder(order).stream())
            .map(payment -> new PaymentResponse(
                payment.getPaymentId(),
                payment.getOrder().getOrderId(),
                payment.getPaymentMethod(),
                payment.getPaymentStatus(),
                payment.getPaymentDate(),
                payment.getAmount(),
                payment.getShippingFullName(),
                payment.getShippingAddress(),
                payment.getShippingCity(),
                payment.getShippingProvince(),
                payment.getShippingZipCode()
            ))
            .collect(Collectors.toList());
    }

    public PaymentResponse getPaymentById(String username, Long paymentId) {
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return null;
        }

        Optional<Payment> paymentOpt = paymentRepository.findById(paymentId);
        if (paymentOpt.isEmpty()) {
            return null;
        }

        Payment payment = paymentOpt.get();
        if (!payment.getOrder().getUser().getUserId().equals(user.getUserId())) {
            return null;
        }

        return new PaymentResponse(
            payment.getPaymentId(),
            payment.getOrder().getOrderId(),
            payment.getPaymentMethod(),
            payment.getPaymentStatus(),
            payment.getPaymentDate(),
            payment.getAmount(),
            payment.getShippingFullName(),
            payment.getShippingAddress(),
            payment.getShippingCity(),
            payment.getShippingProvince(),
            payment.getShippingZipCode()
        );
    }
}