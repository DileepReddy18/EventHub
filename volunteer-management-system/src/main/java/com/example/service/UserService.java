package com.example.service;

import com.example.model.dto.UserRequestDTO;
import com.example.model.dto.UserResponseDTO;
import com.example.model.entity.UserDetails;
import com.example.model.entity.UserSession;
import com.example.repository.UserRepository;
import com.example.repository.UserSessionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSessionRepository sessionRepository;

    public UserResponseDTO registerUser(UserRequestDTO request) {
        if (userRepository.existsByEmailId(request.getEmailId())) {
            return response("User already exists!");
        }

        UserDetails user = new UserDetails();
        user.setEmailId(request.getEmailId());
        user.setPassword(request.getPassword());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        user.setUserRole(request.getUserRole());
        user.setCreatedTime(LocalDateTime.now());

        userRepository.save(user);
        return response("User registered successfully!");
    }

    public UserResponseDTO loginUser(UserRequestDTO request) {
        UserDetails user = userRepository.findByEmailId(request.getEmailId());
        if (user == null) return response("User not found!");

        if (!user.getPassword().equals(request.getPassword()))
            return response("Invalid password!");

        UserSession session = sessionRepository.findByEmailId(request.getEmailId());
        if (session == null) {
            session = new UserSession();
            session.setSessionId(UUID.randomUUID().toString());
            session.setEmailId(user.getEmailId());
            session.setLoginTime(LocalDateTime.now().toString());
            sessionRepository.save(session);
        }

        UserResponseDTO res = response("Login successful!");
        res.setSessionId(session.getSessionId());
        return res;
    }

    public UserResponseDTO updateUser(UserRequestDTO request) {
        UserDetails user = userRepository.findByEmailId(request.getEmailId());
        if (user == null) return response("User not found!");

        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        userRepository.save(user);

        return response("Profile updated successfully!");
    }

    public UserResponseDTO resetPassword(UserRequestDTO request) {
        UserDetails user = userRepository.findByEmailId(request.getEmailId());
        if (user == null) return response("User not found!");

        if (!user.getPassword().equals(request.getPassword()))
            return response("Old password incorrect!");

        user.setPassword(request.getNewPassword());
        userRepository.save(user);

        return response("Password updated successfully!");
    }

    public UserResponseDTO getProfile(String emailId) {
        UserDetails user = userRepository.findByEmailId(emailId);
        if (user == null) return response("User not found!");

        UserResponseDTO res = new UserResponseDTO();
        res.setEmailId(user.getEmailId());
        res.setPhoneNumber(user.getPhoneNumber());
        res.setAddress(user.getAddress());
        res.setUserRole(user.getUserRole());
        res.setCreatedTime(user.getCreatedTime());

        UserSession session = sessionRepository.findByEmailId(emailId);
        if (session != null) {
            res.setSessionId(session.getSessionId());
        }
        return res;
    }

    public UserResponseDTO logout(String sessionId) {
        if (!sessionRepository.existsById(sessionId))
            return response("Session not found!");

        sessionRepository.deleteById(sessionId);
        return response("Logout successful!");
    }

    private UserResponseDTO response(String msg) {
        UserResponseDTO res = new UserResponseDTO();
        res.setMessage(msg);
        return res;
    }
}
