package com.example.loopcart.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.loopcart.dto.AddProductRequest;
import com.example.loopcart.dto.AdminOrderResponse;
import com.example.loopcart.dto.ContactResponse;
import com.example.loopcart.dto.EditProductRequest;
import com.example.loopcart.dto.MarkOrderRequest;
import com.example.loopcart.dto.NewsletterSubscriptionResponse;
import com.example.loopcart.dto.OrderItemResponse;
import com.example.loopcart.dto.SendContactEmailRequest;
import com.example.loopcart.dto.SendEmailRequest;
import com.example.loopcart.dto.UserProfileResponse;
import com.example.loopcart.dto.UserRegistrationRequest;
import com.example.loopcart.model.ContactMessage;
import com.example.loopcart.model.Order;
import com.example.loopcart.model.OrderStatus;
import com.example.loopcart.model.Payment;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.OrderRepository;
import com.example.loopcart.repository.PaymentRepository;
import com.example.loopcart.repository.UserRepository;
import com.example.loopcart.service.ContactService;
import com.example.loopcart.service.EmailService;
import com.example.loopcart.service.NewsletterService;
import com.example.loopcart.service.ProductService;
import com.example.loopcart.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/Admin")
@SecurityRequirement(name = "bearer-key")
@Tag(name = "Admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private ProductService productService;

    @Autowired
    private ContactService contactService;

    @Autowired
    private NewsletterService newsletterService;

    @Autowired
    private EmailService emailService;

    @Tag(name = "Admin")
    @Operation(summary = "Get Admin Profile", description = "Get current admin's profile information")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/Profile")
    public ResponseEntity<UserProfileResponse> getAdminProfile() {
        String username = getCurrentUsername();
        if (username == null) {
            return ResponseEntity.badRequest().build();
        }

        User user = userRepository.findByUsername(username);
        if (user == null || !user.getRole().equals(User.Role.ADMIN)) {
            return ResponseEntity.notFound().build();
        }

        UserProfileResponse profile = new UserProfileResponse(
            user.getUserId(),
            user.getUsername(),
            user.getEmail(),
            user.getFullName(),
            user.getAddress(),
            user.getPhoneNumber(),
            user.getRole().toString(),
            user.getStatus().toString()
        );

        return ResponseEntity.ok(profile);
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get All Users", description = "Get all users (both admin and user roles)")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/Users")
    public ResponseEntity<List<UserProfileResponse>> getAllUsers() {
        List<User> users = userRepository.findAll();

        List<UserProfileResponse> userProfiles = users.stream()
            .map(user -> new UserProfileResponse(
                user.getUserId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getAddress(),
                user.getPhoneNumber(),
                user.getRole().toString(),
                user.getStatus().toString()
            ))
            .collect(Collectors.toList());

        return ResponseEntity.ok(userProfiles);
    }

    @Tag(name = "Admin")
    @Operation(summary = "Create User", description = "Create a new user (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/Users/Create")
    public ResponseEntity<String> createUser(@RequestBody UserRegistrationRequest request) {
        String result = userService.registerUser(
            request.getEmail(),
            request.getUsername(),
            request.getPassword(),
            request.getFullName(),
            request.getAddress(),
            request.getPhoneNumber(),
            User.Role.USER  // Default to USER role when admin creates user
        );

        if ("User registered successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Delete User", description = "Delete a user by id or username (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/Users/Delete")
    public ResponseEntity<String> deleteUser(@RequestParam(required = false) Long id, @RequestParam(required = false) String username) {
        String result = userService.deleteUser(id, username);
        if ("User deleted successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Add Product", description = "Add a new product (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/Products/AddProduct")
    public ResponseEntity<String> addProduct(@RequestBody AddProductRequest request) {
        String result = productService.addProduct(request.getName(), request.getDescription(), request.getPrice(), request.getStockQuantity(), request.getCategory(), request.getImageUrl());
        if ("Product added successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Edit Product", description = "Edit an existing product (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/Products/EditProduct")
    public ResponseEntity<String> editProduct(@RequestBody EditProductRequest request) {
        String result = productService.editProduct(request.getProductId(), request.getName(), request.getDescription(), request.getPrice(), request.getStockQuantity(), request.getCategory(), request.getImageUrl(), request.getStatus());
        if ("Product updated successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Delete Product", description = "Delete a product by id or name (admin only)")
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/Products")
    public ResponseEntity<String> deleteProduct(@RequestParam(required = false) Long id, @RequestParam(required = false) String name) {
        String result = productService.deleteProduct(id, name);
        if ("Product deleted successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get All Orders", description = "Get all orders with optional filtering by status and user")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/AllOrders")
    public ResponseEntity<List<AdminOrderResponse>> getAllOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Long userId) {
        List<Order> orders;

        if (status != null && userId != null) {
            orders = orderRepository.findByStatusAndUserUserId(status, userId);
        } else if (status != null) {
            orders = orderRepository.findByStatus(status);
        } else if (userId != null) {
            orders = orderRepository.findByUserUserId(userId);
        } else {
            orders = orderRepository.findAll();
        }

        List<AdminOrderResponse> responses = orders.stream()
            .map(order -> {
                List<OrderItemResponse> items = order.getOrderItems().stream()
                    .map(item -> new OrderItemResponse(
                        item.getProduct().getProductId(),
                        item.getProduct().getName(),
                        item.getProduct().getDescription() != null ? item.getProduct().getDescription() : "",
                        item.getPrice(),
                        item.getQuantity(),
                        item.getTotalPrice()
                    ))
                    .collect(Collectors.toList());

                return new AdminOrderResponse(
                    order.getOrderId(),
                    order.getOrderDate(),
                    order.getTotalAmount(),
                    order.getStatus(),
                    order.getUser().getUsername(),
                    order.getUser().getEmail(),
                    order.getUser().getFullName(),
                    items
                );
            })
            .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get Order by ID", description = "Get a specific order by ID")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/AllOrders/{orderId}")
    public ResponseEntity<AdminOrderResponse> getOrderById(@PathVariable Long orderId) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Order order = orderOpt.get();

        List<OrderItemResponse> items = order.getOrderItems().stream()
            .map(item -> new OrderItemResponse(
                item.getProduct().getProductId(),
                item.getProduct().getName(),
                item.getProduct().getDescription() != null ? item.getProduct().getDescription() : "",
                item.getPrice(),
                item.getQuantity(),
                item.getTotalPrice()
            ))
            .collect(Collectors.toList());

        AdminOrderResponse response = new AdminOrderResponse(
            order.getOrderId(),
            order.getOrderDate(),
            order.getTotalAmount(),
            order.getStatus(),
            order.getUser().getUsername(),
            order.getUser().getEmail(),
            order.getUser().getFullName(),
            items
        );

        return ResponseEntity.ok(response);
    }

    @Tag(name = "Admin")
    @Operation(summary = "Mark Order as Confirmed", description = "Mark an order as confirmed")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/Orders/MarkConfirmed")
    public ResponseEntity<String> markOrderConfirmed(@RequestBody MarkOrderRequest request) {
        Optional<Order> orderOpt = orderRepository.findById(request.getOrderId());
        if (orderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Order not found");
        }

        Order order = orderOpt.get();
        if (order.getStatus() != OrderStatus.PROCESSING) {
            return ResponseEntity.badRequest().body("Order must be in PROCESSING status to mark as confirmed");
        }

        order.setStatus(OrderStatus.CONFIRMED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        orderRepository.save(order);

        return ResponseEntity.ok("Order marked as confirmed");
    }

    @Tag(name = "Admin")
    @Operation(summary = "Mark Order as Shipped", description = "Mark an order as shipped")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/Orders/MarkShipped")
    public ResponseEntity<String> markOrderShipped(@RequestBody MarkOrderRequest request) {
        Optional<Order> orderOpt = orderRepository.findById(request.getOrderId());
        if (orderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Order not found");
        }

        Order order = orderOpt.get();
        if (order.getStatus() != OrderStatus.CONFIRMED) {
            return ResponseEntity.badRequest().body("Order must be in CONFIRMED status to mark as shipped");
        }

        order.setStatus(OrderStatus.SHIPPED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        orderRepository.save(order);

        return ResponseEntity.ok("Order marked as shipped");
    }

    @Tag(name = "Admin")
    @Operation(summary = "Mark Order as Delivered", description = "Mark an order as delivered")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/Orders/MarkDelivered")
    public ResponseEntity<String> markOrderDelivered(@RequestBody MarkOrderRequest request) {
        Optional<Order> orderOpt = orderRepository.findById(request.getOrderId());
        if (orderOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Order not found");
        }

        Order order = orderOpt.get();
        if (order.getStatus() != OrderStatus.SHIPPED) {
            return ResponseEntity.badRequest().body("Order must be in SHIPPED status to mark as delivered");
        }

        order.setStatus(OrderStatus.DELIVERED);
        order.setUpdatedAt(java.time.LocalDateTime.now());
        orderRepository.save(order);

        return ResponseEntity.ok("Order marked as delivered");
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get Payment Details by Order ID", description = "Get payment details for a specific order")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/PaymentDetails")
    public ResponseEntity<Map<String, Object>> getPaymentDetails(@RequestParam Long orderId) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<Payment> payments = paymentRepository.findByOrder(orderOpt.get());
        if (payments.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Payment payment = payments.get(0); // assuming one payment per order

        Map<String, Object> details = new HashMap<>();
        details.put("paymentMethod", payment.getPaymentMethod());
        details.put("amount", payment.getAmount());
        details.put("fullName", payment.getShippingFullName());
        details.put("address", payment.getShippingAddress());
        details.put("city", payment.getShippingCity());
        details.put("province", payment.getShippingProvince());
        details.put("zipCode", payment.getShippingZipCode());

        return ResponseEntity.ok(details);
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get All Contact Messages", description = "Get all contact messages submitted by users")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/ContactMessages")
    public ResponseEntity<List<ContactResponse>> getAllContactMessages() {
        try {
            List<ContactResponse> messages = contactService.getAllContactMessages();
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Update Contact Message Status", description = "Update the status of a contact message")
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/ContactMessages/{id}/Status")
    public ResponseEntity<String> updateContactMessageStatus(
            @PathVariable Long id,
            @RequestParam ContactMessage.ContactStatus status) {
        try {
            String result = contactService.updateContactMessageStatus(id, status);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update contact message status: " + e.getMessage());
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Get All Newsletter Subscriptions", description = "Get all newsletter subscriptions")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/Newsletter/Subscriptions")
    public ResponseEntity<List<NewsletterSubscriptionResponse>> getAllNewsletterSubscriptions() {
        try {
            List<NewsletterSubscriptionResponse> subscriptions = newsletterService.getAllSubscriptions();
            return ResponseEntity.ok(subscriptions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Send Email to Newsletter Subscribers", description = "Send email to all active newsletter subscribers")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/SendMail/NewsSubscribers")
    public ResponseEntity<String> sendEmailToNewsletterSubscribers(@RequestBody SendEmailRequest request) {
        try {
            if (request.getSubject() == null || request.getSubject().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Subject is required");
            }
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Content is required");
            }

            String result = emailService.sendEmailToNewsletterSubscribers(
                    request.getSubject(),
                    request.getContent(),
                    request.getImageLinks()
            );
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to send emails: " + e.getMessage());
        }
    }

    @Tag(name = "Admin")
    @Operation(summary = "Send Email to Contact Submitter", description = "Send email to a specific contact form submitter")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/SendMail/ContactSubmitters")
    public ResponseEntity<String> sendEmailToContactSubmitter(@RequestBody SendContactEmailRequest request) {
        try {
            if (request.getContactId() == null) {
                return ResponseEntity.badRequest().body("Contact ID is required");
            }
            if (request.getSubject() == null || request.getSubject().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Subject is required");
            }
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Content is required");
            }

            String result = emailService.sendEmailToContactSubmitter(
                    request.getContactId(),
                    request.getSubject(),
                    request.getContent(),
                    request.getImageLinks()
            );
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to send email: " + e.getMessage());
        }
    }

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}