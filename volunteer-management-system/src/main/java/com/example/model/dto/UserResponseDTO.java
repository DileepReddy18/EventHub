package com.example.model.dto;

import com.example.model.entity.UserRole;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

import java.time.LocalDateTime;
@JsonInclude(JsonInclude.Include.NON_NULL)
@Data
public class UserResponseDTO {

    private String message;

    private String emailId;
    private Long phoneNumber;
    private String address;
    private UserRole userRole;
    private LocalDateTime createdTime;

    private String sessionId;
}
