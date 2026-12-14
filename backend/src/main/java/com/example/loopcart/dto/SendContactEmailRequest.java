package com.example.loopcart.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SendContactEmailRequest {
    private Long contactId;
    private String subject;
    private String content;
    private List<String> imageLinks;
}
