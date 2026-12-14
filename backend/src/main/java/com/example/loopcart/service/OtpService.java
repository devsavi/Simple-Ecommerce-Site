package com.example.loopcart.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class OtpService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    private Map<String, String> otpStorage = new HashMap<>();
    private Random random = new Random();

    public void sendOtp(String email) {
        if (senderEmail == null || senderEmail.isBlank()) {
            throw new IllegalStateException("EMAIL_USERNAME is not configured");
        }

        String otp = generateOtp();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Your OTP Code");
        message.setText("Your OTP code is: " + otp + "\n\nThis code will expire in 5 minutes.");

        mailSender.send(message);
        otpStorage.put(email, otp);
    }

    public boolean verifyOtp(String email, String otp) {
        String storedOtp = otpStorage.get(email);
        if (storedOtp != null && storedOtp.equals(otp)) {
            otpStorage.remove(email); // Remove after successful verification
            return true;
        }
        return false;
    }

    private String generateOtp() {
        return String.format("%06d", random.nextInt(999999));
    }
}