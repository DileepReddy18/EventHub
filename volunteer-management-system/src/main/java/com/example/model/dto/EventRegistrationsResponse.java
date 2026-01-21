package com.example.model.dto;

import lombok.Data;
import java.util.List;

@Data
public class EventRegistrationsResponse {
    private Integer totalRegistrations;
    private List<String> volunteers;
}
