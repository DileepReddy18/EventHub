package com.example.model.dto;

import com.example.model.entity.UserRole;
import lombok.Data;

@Data
public class UserRequestDTO {

    private String emailId;
    private String password;
    private String newPassword;

    private Long phoneNumber;
    private String address;

    private UserRole userRole;

    private String sessionId;
}
