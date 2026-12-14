package com.example.loopcart.dto;

public class NewsletterSubscribeRequest {
    private String email;
    private String name;

    // Constructors
    public NewsletterSubscribeRequest() {}

    public NewsletterSubscribeRequest(String email, String name) {
        this.email = email;
        this.name = name;
    }

    // Getters and Setters
    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}