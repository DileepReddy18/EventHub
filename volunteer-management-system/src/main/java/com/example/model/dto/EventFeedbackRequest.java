package com.example.model.dto;

import lombok.Data;

@Data
public class EventFeedbackRequest {
    private Integer eventId;
    private String emailId;
    private Integer rating;
}
