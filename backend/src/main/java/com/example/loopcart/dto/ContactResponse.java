package com.example.loopcart.dto;

import com.example.loopcart.model.ContactMessage;

import java.time.LocalDateTime;

public class ContactResponse {
    private Long contactId;
    private String name;
    private String email;
    private String subject;
    private String message;
    private ContactMessage.ContactStatus status;
    private LocalDateTime createdAt;

    // Constructors
    public ContactResponse() {}

    public ContactResponse(ContactMessage contactMessage) {
        this.contactId = contactMessage.getContactId();
        this.name = contactMessage.getName();
        this.email = contactMessage.getEmail();
        this.subject = contactMessage.getSubject();
        this.message = contactMessage.getMessage();
        this.status = contactMessage.getStatus();
        this.createdAt = contactMessage.getCreatedAt();
    }

    // Getters and Setters
    public Long getContactId() {
        return contactId;
    }

    public void setContactId(Long contactId) {
        this.contactId = contactId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public ContactMessage.ContactStatus getStatus() {
        return status;
    }

    public void setStatus(ContactMessage.ContactStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}