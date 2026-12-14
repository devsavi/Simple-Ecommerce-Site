package com.example.loopcart.dto;

import lombok.Data;

@Data
public class UserProfileResponse {
    private Long userId;
    private String username;
    private String email;
    private String fullName;
    private String address;
    private String phoneNumber;
    private String role;
    private String status;

    public UserProfileResponse(Long userId, String username, String email, String fullName,
                              String address, String phoneNumber, String role, String status) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.address = address;
        this.phoneNumber = phoneNumber;
        this.role = role;
        this.status = status;
    }
}