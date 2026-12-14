package com.example.loopcart.dto;

import lombok.Data;

@Data
public class LoginResponse {
    private String token;
    private UserProfileResponse user;

    public LoginResponse(String token, UserProfileResponse user) {
        this.token = token;
        this.user = user;
    }
}