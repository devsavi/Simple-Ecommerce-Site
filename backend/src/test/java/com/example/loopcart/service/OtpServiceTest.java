package com.example.loopcart.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

class OtpServiceTest {

    private JavaMailSender mailSender;
    private OtpService otpService;

    @BeforeEach
    void setUp() {
        mailSender = org.mockito.Mockito.mock(JavaMailSender.class);
        otpService = new OtpService();
        ReflectionTestUtils.setField(otpService, "mailSender", mailSender);
        ReflectionTestUtils.setField(otpService, "senderEmail", "noreply@loopcart.com");
    }

    @Test
    void sendsOtpFromConfiguredSender() {
        ArgumentCaptor<SimpleMailMessage> messageCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);

        otpService.sendOtp("customer@example.com");

        verify(mailSender).send(messageCaptor.capture());
        SimpleMailMessage sentMessage = messageCaptor.getValue();
        assertArrayEquals(new String[]{"customer@example.com"}, sentMessage.getTo());
        assertEquals("noreply@loopcart.com", sentMessage.getFrom());
    }

    @Test
    void doesNotAcceptOtpWhenEmailSendFails() {
        doThrow(new MailSendException("SMTP unavailable")).when(mailSender).send(any(SimpleMailMessage.class));

        assertThrows(MailSendException.class, () -> otpService.sendOtp("customer@example.com"));
        assertFalse(otpService.verifyOtp("customer@example.com", "000000"));
    }

    @Test
    void requiresConfiguredSender() {
        ReflectionTestUtils.setField(otpService, "senderEmail", "");

        assertThrows(IllegalStateException.class, () -> otpService.sendOtp("customer@example.com"));
    }
}
