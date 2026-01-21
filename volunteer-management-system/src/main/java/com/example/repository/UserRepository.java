package com.example.repository;

import com.example.model.entity.UserDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<UserDetails, String> {

    boolean existsByEmailId(String emailId);

    UserDetails findByEmailId(String emailId);
}
