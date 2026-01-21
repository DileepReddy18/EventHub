package com.example.model.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EventListResponseDTO {

    private Integer eventId;
    private String name;
    private String description;
    private String address;
    private String city;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer volunteersNeeded;
    private Boolean registrationAllowed;
    private Float rating;
    private String status;
    private String organizerId;
}
