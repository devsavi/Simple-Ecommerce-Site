package com.example.loopcart.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.loopcart.dto.LoginResponse;
import com.example.loopcart.dto.UserProfileResponse;
import com.example.loopcart.model.OrderStatus;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.OrderRepository;
import com.example.loopcart.repository.UserRepository;
import com.example.loopcart.util.JwtUtil;
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private JwtUtil jwtUtil;

    public String registerUser(String email, String username, String password, String fullName, String address, String phoneNumber, User.Role role) {
        // Check if user already exists
        if (userRepository.existsByEmail(email) || userRepository.existsByUsername(username)) {
            return "User already exists";
        }

        // Create new user
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(password); // In production, encode password
        user.setFullName(fullName);
        user.setAddress(address);
        user.setPhoneNumber(phoneNumber);
        user.setRole(role);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        userRepository.save(user);
        return "User registered successfully";
    }

    public LoginResponse login(String usernameOrEmail, String password) {
        Optional<User> optionalUser = userRepository.findByUsernameOrEmail(usernameOrEmail, usernameOrEmail);
        if (optionalUser.isPresent()) {
            User user = optionalUser.get();
            if (user.getPassword().equals(password)) {
                String token = jwtUtil.generateToken(user.getUsername(), user.getEmail(), user.getRole().toString());
                UserProfileResponse userProfile = new UserProfileResponse(
                    user.getUserId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getFullName(),
                    user.getAddress(),
                    user.getPhoneNumber(),
                    user.getRole().toString(),
                    user.getStatus().toString()
                );
                return new LoginResponse(token, userProfile);
            }
        }
        return null;
    }

    public String deleteUser(Long id, String username) {
        User user;
        if (id != null) {
            Optional<User> optionalUser = userRepository.findById(id);
            if (optionalUser.isEmpty()) {
                return "User not found";
            }
            user = optionalUser.get();
        } else if (username != null) {
            user = userRepository.findByUsername(username);
            if (user == null) {
                return "User not found";
            }
        } else {
            return "Provide id or username to delete";
        }

        // Prevent deleting admin users
        if (user.getRole() == User.Role.ADMIN) {
            return "Cannot delete admin user";
        }

        // Check if user has active orders
        if (orderRepository.existsByUserUserIdAndStatusIn(user.getUserId(), List.of(OrderStatus.PENDING, OrderStatus.PROCESSING, OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED))) {
            return "Cannot delete user as they have active orders";
        }

        userRepository.delete(user);
        return "User deleted successfully";
    }
}