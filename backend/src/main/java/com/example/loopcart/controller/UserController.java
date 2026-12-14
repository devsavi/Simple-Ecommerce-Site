package com.example.loopcart.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.loopcart.dto.LoginRequest;
import com.example.loopcart.dto.LoginResponse;
import com.example.loopcart.dto.OtpRequest;
import com.example.loopcart.dto.OtpVerificationRequest;
import com.example.loopcart.dto.UserProfileResponse;
import com.example.loopcart.dto.UserRegistrationRequest;
import com.example.loopcart.model.User;
import com.example.loopcart.repository.UserRepository;
import com.example.loopcart.service.OtpService;
import com.example.loopcart.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private OtpService otpService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Tag(name = "EmailVerification")
    @Operation(summary = "Send OTP", description = "Send OTP to email for verification")
    @PostMapping("/EmailVerification/SendOtp")
    public ResponseEntity<String> sendOtp(@RequestBody OtpRequest request) {
        try {
            otpService.sendOtp(request.getEmail());
            return ResponseEntity.ok("OTP sent to " + request.getEmail());
        } catch (MailException | IllegalStateException e) {
            logger.error("Failed to send verification email", e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("Unable to send verification email. Check EMAIL_USERNAME, EMAIL_APP_PASSWORD, and the backend logs.");
        }
    }

    @Tag(name = "EmailVerification")
    @Operation(summary = "Verify OTP", description = "Verify the OTP sent to email")
    @PostMapping("/EmailVerification/VerifyOtp")
    public ResponseEntity<String> verifyOtp(@RequestBody OtpVerificationRequest request) {
        boolean isValid = otpService.verifyOtp(request.getEmail(), request.getOtp());
        if (isValid) {
            return ResponseEntity.ok("OTP verified successfully");
        } else {
            return ResponseEntity.badRequest().body("Invalid OTP");
        }
    }

    @Tag(name = "Register")
    @Operation(summary = "Register New User", description = "Register a new user")
    @PostMapping("/Register/NewUser")
    public ResponseEntity<String> registerNewUser(@RequestBody UserRegistrationRequest request) {
        String result = userService.registerUser(request.getEmail(), request.getUsername(), request.getPassword(), request.getFullName(), request.getAddress(), request.getPhoneNumber(), User.Role.USER);
        if ("User registered successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Register")
    @Operation(summary = "Register New Admin", description = "Register a new admin")
    @PostMapping("/Register/NewAdmin")
    public ResponseEntity<String> registerNewAdmin(@RequestBody UserRegistrationRequest request) {
        String result = userService.registerUser(request.getEmail(), request.getUsername(), request.getPassword(), request.getFullName(), request.getAddress(), request.getPhoneNumber(), User.Role.ADMIN);
        if ("User registered successfully".equals(result)) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @Tag(name = "Authentication")
    @Operation(summary = "Login", description = "Login with username/email and password")
    @PostMapping("/Authentication/Login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse loginResponse = userService.login(request.getUsernameOrEmail(), request.getPassword());
        if (loginResponse == null) {
            return ResponseEntity.badRequest().build();
        } else {
            return ResponseEntity.ok(loginResponse);
        }
    }

    @Tag(name = "User")
    @Operation(summary = "Get User Profile", description = "Get current user's profile information")
    @SecurityRequirement(name = "bearer-key")
    @GetMapping("/User/Profile")
    public ResponseEntity<UserProfileResponse> getUserProfile() {
        String username = getCurrentUsername();
        if (username == null) {
            return ResponseEntity.badRequest().build();
        }

        User user = userRepository.findByUsername(username);
        if (user == null) {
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

    private String getCurrentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null ? authentication.getName() : null;
    }
}