package com.example.loopcart.controller;

import com.example.loopcart.dto.NewsletterSubscribeRequest;
import com.example.loopcart.service.NewsletterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@Tag(name = "Newsletter")
public class Newsletter {

    @Autowired
    private NewsletterService newsletterService;

    @PostMapping("/Newsletter/Subscribe")
    public ResponseEntity<String> subscribeToNewsletter(@RequestBody NewsletterSubscribeRequest request) {
        try {
            String result = newsletterService.subscribeToNewsletter(request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to subscribe to newsletter: " + e.getMessage());
        }
    }

    @PostMapping("/Newsletter/Unsubscribe")
    public ResponseEntity<String> unsubscribeFromNewsletter(@RequestParam String email) {
        try {
            String result = newsletterService.unsubscribeFromNewsletter(email);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to unsubscribe from newsletter: " + e.getMessage());
        }
    }
}