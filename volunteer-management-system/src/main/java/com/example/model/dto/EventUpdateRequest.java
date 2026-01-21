package com.example.model.dto;

import lombok.Data;
import java.time.LocalDate;

/*@Data
public class EventUpdateRequest {
    private Integer eventId;
    private String address;
    private String city;

    private String sessionId; // ✅ added
}*/

@Data
public class EventUpdateRequest {
    private Integer eventId;
    private String eventName;
    private String address;
    private String city;
    private LocalDate eventStartDate;
    private LocalDate eventEndDate;
    private Integer maxAllowedRegistrations;
    private Boolean registrationAllowed;
    private String sessionId; // ✅ added
}

