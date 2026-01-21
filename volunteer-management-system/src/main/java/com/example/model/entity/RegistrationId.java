package com.example.model.entity;

import lombok.Data;
import java.io.Serializable;

@Data
public class RegistrationId implements Serializable {
    private String volunteerId;
    private Integer eventId;
}
