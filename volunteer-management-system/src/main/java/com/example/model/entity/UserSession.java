package com.example.model.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "user_session")
@Data
public class UserSession {

    @Id
    private String sessionId;

    private String emailId;

    private String loginTime;
}
