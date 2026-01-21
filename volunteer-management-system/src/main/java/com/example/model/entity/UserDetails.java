package com.example.model.entity;

import com.example.model.entity.UserRole;
import jakarta.persistence.*;
        import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_details")
@Data
public class UserDetails {

    @Id
    @Column(name = "email_id")
    private String emailId;

    @Column(name = "phone_number")
    private Long phoneNumber;

    private String address;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_role", nullable = false)
    private UserRole userRole;

    @CreationTimestamp  // automatically sets timestamp on insert
    @Column(name = "created_time", nullable = false, updatable = false)
    private LocalDateTime createdTime;
}
