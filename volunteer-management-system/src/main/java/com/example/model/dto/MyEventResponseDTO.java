package com.example.model.dto;


import lombok.Data;
import java.time.LocalDate;

@Data
public class MyEventResponseDTO {

    private Integer eventId;
    private String eventName;
    private String description;
    private String address;   // ✅ ADD
    private String city;
    private LocalDate startDate;
    private LocalDate endDate;

    private String status;               // UPCOMING | ONGOING | COMPLETED

    // Volunteer-specific
    private String registrationStatus;   // REGISTERED | UNREGISTERED
    private Boolean feedbackGiven;        // true / false
}
