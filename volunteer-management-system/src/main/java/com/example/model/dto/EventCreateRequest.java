package com.example.model.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
/*public class EventCreateRequest {
    private String eventName;
    private String description;
    private String address;
    private String city;
    private LocalDate eventStartDate;
    private LocalDate eventEndDate;
    private Integer maxAllowedRegistrations;
    private String organizerId;
    private Boolean registrationAllowed;
}*/

public class EventCreateRequest {
    private String eventName;
    private String description;
    private String address;
    private String city;
    private LocalDate eventStartDate;
    private LocalDate eventEndDate;
    private Integer maxAllowedRegistrations;
    private Boolean registrationAllowed;

    private String sessionId; // ✅ added
}
