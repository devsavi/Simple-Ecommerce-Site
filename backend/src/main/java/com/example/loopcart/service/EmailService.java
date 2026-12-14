package com.example.loopcart.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.loopcart.model.ContactMessage;
import com.example.loopcart.model.EmailLog;
import com.example.loopcart.model.NewsletterSubscription;
import com.example.loopcart.repository.ContactMessageRepository;
import com.example.loopcart.repository.EmailLogRepository;
import com.example.loopcart.repository.NewsletterSubscriptionRepository;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private EmailLogRepository emailLogRepository;

    @Autowired
    private NewsletterSubscriptionRepository newsletterSubscriptionRepository;

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    @Transactional
    public String sendEmailToNewsletterSubscribers(String subject, String content, List<String> imageLinks) {
        List<NewsletterSubscription> activeSubscribers = newsletterSubscriptionRepository.findByIsActive(true);

        if (activeSubscribers.isEmpty()) {
            return "No active newsletter subscribers found";
        }

        int successCount = 0;
        int failureCount = 0;

        for (NewsletterSubscription subscriber : activeSubscribers) {
            try {
                sendHtmlEmail(subscriber.getEmail(), subject, content, imageLinks);

                // Log successful email
                EmailLog log = new EmailLog();
                log.setRecipientEmail(subscriber.getEmail());
                log.setRecipientType(EmailLog.RecipientType.NEWSLETTER_SUBSCRIBER);
                log.setSubject(subject);
                log.setContent(content);
                log.setImageLinks(imageLinks != null ? String.join(",", imageLinks) : null);
                log.setStatus(EmailLog.EmailStatus.SENT);
                log.setSentAt(LocalDateTime.now());
                log.setCreatedAt(LocalDateTime.now());
                log.setUpdatedAt(LocalDateTime.now());
                emailLogRepository.save(log);

                successCount++;
            } catch (Exception e) {
                // Log failed email
                EmailLog log = new EmailLog();
                log.setRecipientEmail(subscriber.getEmail());
                log.setRecipientType(EmailLog.RecipientType.NEWSLETTER_SUBSCRIBER);
                log.setSubject(subject);
                log.setContent(content);
                log.setImageLinks(imageLinks != null ? String.join(",", imageLinks) : null);
                log.setStatus(EmailLog.EmailStatus.FAILED);
                log.setErrorMessage(e.getMessage());
                log.setCreatedAt(LocalDateTime.now());
                log.setUpdatedAt(LocalDateTime.now());
                emailLogRepository.save(log);

                failureCount++;
            }
        }

        return String.format("Email sent to %d subscribers successfully. %d failed.", successCount, failureCount);
    }

    @Transactional
    public String sendEmailToContactSubmitter(Long contactId, String subject, String content, List<String> imageLinks) {
        ContactMessage contactMessage = contactMessageRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact message not found with id: " + contactId));

        try {
            sendHtmlEmail(contactMessage.getEmail(), subject, content, imageLinks);

            // Update contact message status to RESPONDED
            contactMessage.setStatus(ContactMessage.ContactStatus.RESPONDED);
            contactMessage.setUpdatedAt(LocalDateTime.now());
            contactMessageRepository.save(contactMessage);

            // Log successful email
            EmailLog log = new EmailLog();
            log.setRecipientEmail(contactMessage.getEmail());
            log.setRecipientType(EmailLog.RecipientType.CONTACT_SUBMITTER);
            log.setSubject(subject);
            log.setContent(content);
            log.setImageLinks(imageLinks != null ? String.join(",", imageLinks) : null);
            log.setStatus(EmailLog.EmailStatus.SENT);
            log.setSentAt(LocalDateTime.now());
            log.setCreatedAt(LocalDateTime.now());
            log.setUpdatedAt(LocalDateTime.now());
            emailLogRepository.save(log);

            return "Email sent successfully to " + contactMessage.getEmail();
        } catch (Exception e) {
            // Log failed email
            EmailLog log = new EmailLog();
            log.setRecipientEmail(contactMessage.getEmail());
            log.setRecipientType(EmailLog.RecipientType.CONTACT_SUBMITTER);
            log.setSubject(subject);
            log.setContent(content);
            log.setImageLinks(imageLinks != null ? String.join(",", imageLinks) : null);
            log.setStatus(EmailLog.EmailStatus.FAILED);
            log.setErrorMessage(e.getMessage());
            log.setCreatedAt(LocalDateTime.now());
            log.setUpdatedAt(LocalDateTime.now());
            emailLogRepository.save(log);

            throw new RuntimeException("Failed to send email: " + e.getMessage());
        }
    }

    private void sendHtmlEmail(String to, String subject, String content, List<String> imageLinks) throws Exception {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setTo(to);
        helper.setSubject(subject);

        // Build HTML content with images
        StringBuilder htmlContent = new StringBuilder();
        htmlContent.append("<html><body>");
        htmlContent.append("<div style='font-family: Arial, sans-serif; line-height: 1.6;'>");
        htmlContent.append(content.replace("\n", "<br>"));
        htmlContent.append("</div>");

        // Add images if provided
        if (imageLinks != null && !imageLinks.isEmpty()) {
            htmlContent.append("<div style='margin-top: 20px;'>");
            for (String imageLink : imageLinks) {
                htmlContent.append("<img src='").append(imageLink)
                        .append("' style='max-width: 100%; height: auto; margin: 10px 0;' />");
            }
            htmlContent.append("</div>");
        }

        htmlContent.append("</body></html>");

        helper.setText(htmlContent.toString(), true);

        mailSender.send(message);
    }
}
