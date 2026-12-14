package com.example.loopcart.dto;

import lombok.Data;

@Data
public class UserRegistrationRequest {
    private String email;
    private String username;
    private String password;
    private String fullName;
    private String address;
    private String phoneNumber;
}