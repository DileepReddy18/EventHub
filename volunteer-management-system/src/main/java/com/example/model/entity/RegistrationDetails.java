package com.example.model.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "registration_details")
@IdClass(RegistrationId.class)
@Data
public class RegistrationDetails {

    @Id
    @Column(name = "volunteer_id", nullable = false)
    private String volunteerId;

    @Id
    @Column(name = "event_id", nullable = false)
    private Integer eventId;

    @Column(nullable = false)
    private String status;

    @Column(name = "check_in")
    private Boolean checkIn;

    @Column
    private Integer rating;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "modified_at")
    private LocalDateTime modifiedAt;
}
