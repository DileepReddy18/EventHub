package com.example.model.dto;

import lombok.Data;

@Data
public class EventCheckInRequest {

    private Integer eventId;
    //private String emailId;
    private String volunteerEmail; // volunteer to be checked in

    private String sessionId; // organizer session
}
