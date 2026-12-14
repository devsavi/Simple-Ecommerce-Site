package com.example.loopcart.service;

import com.example.loopcart.dto.ContactRequest;
import com.example.loopcart.dto.ContactResponse;
import com.example.loopcart.model.ContactMessage;
import com.example.loopcart.repository.ContactMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ContactService {

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    public String submitContactMessage(ContactRequest request) {
        ContactMessage contactMessage = new ContactMessage();
        contactMessage.setName(request.getName());
        contactMessage.setEmail(request.getEmail());
        contactMessage.setSubject(request.getSubject());
        contactMessage.setMessage(request.getMessage());

        contactMessageRepository.save(contactMessage);
        return "Contact message submitted successfully";
    }

    public List<ContactResponse> getAllContactMessages() {
        return contactMessageRepository.findAll()
                .stream()
                .map(ContactResponse::new)
                .collect(Collectors.toList());
    }

    public String updateContactMessageStatus(Long contactId, ContactMessage.ContactStatus status) {
        Optional<ContactMessage> optionalContact = contactMessageRepository.findById(contactId);
        if (optionalContact.isEmpty()) {
            return "Contact message not found";
        }

        ContactMessage contactMessage = optionalContact.get();
        contactMessage.setStatus(status);
        contactMessageRepository.save(contactMessage);

        return "Contact message status updated successfully";
    }
}