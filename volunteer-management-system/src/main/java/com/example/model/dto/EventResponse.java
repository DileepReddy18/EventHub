package com.example.model.dto;

import lombok.Data;

@Data
public class EventResponse {
    private String status;
    private Integer eventId;
    private String message;
}
