package com.example.loopcart.service;

import com.example.loopcart.dto.NewsletterSubscribeRequest;
import com.example.loopcart.dto.NewsletterSubscriptionResponse;
import com.example.loopcart.model.NewsletterSubscription;
import com.example.loopcart.repository.NewsletterSubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class NewsletterService {

    @Autowired
    private NewsletterSubscriptionRepository newsletterSubscriptionRepository;

    public String subscribeToNewsletter(NewsletterSubscribeRequest request) {
        // Check if email is already subscribed
        Optional<NewsletterSubscription> existingSubscription = newsletterSubscriptionRepository.findByEmail(request.getEmail());

        if (existingSubscription.isPresent()) {
            NewsletterSubscription subscription = existingSubscription.get();
            if (subscription.getIsActive()) {
                return "Email is already subscribed to newsletter";
            } else {
                // Reactivate subscription
                subscription.setIsActive(true);
                subscription.setUnsubscribedAt(null);
                newsletterSubscriptionRepository.save(subscription);
                return "Newsletter subscription reactivated successfully";
            }
        }

        // Create new subscription
        NewsletterSubscription subscription = new NewsletterSubscription();
        subscription.setEmail(request.getEmail());
        subscription.setName(request.getName());
        subscription.setIsActive(true);

        newsletterSubscriptionRepository.save(subscription);
        return "Successfully subscribed to newsletter";
    }

    public String unsubscribeFromNewsletter(String email) {
        Optional<NewsletterSubscription> optionalSubscription = newsletterSubscriptionRepository.findByEmail(email);

        if (optionalSubscription.isEmpty()) {
            return "Email not found in newsletter subscriptions";
        }

        NewsletterSubscription subscription = optionalSubscription.get();
        if (!subscription.getIsActive()) {
            return "Email is already unsubscribed";
        }

        subscription.setIsActive(false);
        subscription.setUnsubscribedAt(LocalDateTime.now());
        newsletterSubscriptionRepository.save(subscription);

        return "Successfully unsubscribed from newsletter";
    }

    public List<NewsletterSubscriptionResponse> getAllSubscriptions() {
        return newsletterSubscriptionRepository.findAll()
                .stream()
                .map(NewsletterSubscriptionResponse::new)
                .collect(Collectors.toList());
    }
}