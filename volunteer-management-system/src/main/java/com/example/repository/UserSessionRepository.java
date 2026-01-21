package com.example.repository;

import com.example.model.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserSessionRepository extends JpaRepository<UserSession, String> {

    UserSession findByEmailId(String emailId);
}
