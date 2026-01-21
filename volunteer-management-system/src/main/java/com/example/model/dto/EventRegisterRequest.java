package com.example.model.dto;

import lombok.Data;

@Data
public class EventRegisterRequest {
    private Integer eventId;
    private String sessionId;
}

/*@Data
public class EventRegisterRequest {
    private Integer eventId;
    private String emailId;
}*/
