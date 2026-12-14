package com.example.loopcart.controller;

import com.example.loopcart.dto.ContactRequest;
import com.example.loopcart.service.ContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@Tag(name = "Contact")
public class Contact {

    @Autowired
    private ContactService contactService;

    @PostMapping("/Contact")
    public ResponseEntity<String> submitContactMessage(@RequestBody ContactRequest request) {
        try {
            String result = contactService.submitContactMessage(request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to submit contact message: " + e.getMessage());
        }
    }
}