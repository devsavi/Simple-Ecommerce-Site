package com.example.loopcart.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.loopcart.model.EmailLog;

@Repository
public interface EmailLogRepository extends JpaRepository<EmailLog, Long> {
    List<EmailLog> findByRecipientEmail(String recipientEmail);
    List<EmailLog> findByRecipientType(EmailLog.RecipientType recipientType);
    List<EmailLog> findByStatus(EmailLog.EmailStatus status);
}
