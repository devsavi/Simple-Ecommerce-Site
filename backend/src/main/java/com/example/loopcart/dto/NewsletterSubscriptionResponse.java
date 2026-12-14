package com.example.loopcart.dto;

import com.example.loopcart.model.NewsletterSubscription;

import java.time.LocalDateTime;

public class NewsletterSubscriptionResponse {
    private Long subscriptionId;
    private String email;
    private String name;
    private Boolean isActive;
    private LocalDateTime subscribedAt;
    private LocalDateTime unsubscribedAt;

    // Constructors
    public NewsletterSubscriptionResponse() {}

    public NewsletterSubscriptionResponse(NewsletterSubscription subscription) {
        this.subscriptionId = subscription.getSubscriptionId();
        this.email = subscription.getEmail();
        this.name = subscription.getName();
        this.isActive = subscription.getIsActive();
        this.subscribedAt = subscription.getSubscribedAt();
        this.unsubscribedAt = subscription.getUnsubscribedAt();
    }

    // Getters and Setters
    public Long getSubscriptionId() {
        return subscriptionId;
    }

    public void setSubscriptionId(Long subscriptionId) {
        this.subscriptionId = subscriptionId;
    }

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

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public LocalDateTime getSubscribedAt() {
        return subscribedAt;
    }

    public void setSubscribedAt(LocalDateTime subscribedAt) {
        this.subscribedAt = subscribedAt;
    }

    public LocalDateTime getUnsubscribedAt() {
        return unsubscribedAt;
    }

    public void setUnsubscribedAt(LocalDateTime unsubscribedAt) {
        this.unsubscribedAt = unsubscribedAt;
    }
}