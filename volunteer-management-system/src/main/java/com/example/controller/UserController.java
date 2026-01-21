package com.example.controller;

import com.example.model.dto.UserRequestDTO;
import com.example.model.dto.UserResponseDTO;
import com.example.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public UserResponseDTO register(@RequestBody UserRequestDTO request) {
        return userService.registerUser(request);
    }

    @PostMapping("/login")
    public UserResponseDTO login(@RequestBody UserRequestDTO request) {
        return userService.loginUser(request);
    }

    @PutMapping("/update")
    public UserResponseDTO update(@RequestBody UserRequestDTO request) {
        return userService.updateUser(request);
    }

    @PutMapping("/reset-password")
    public UserResponseDTO resetPassword(@RequestBody UserRequestDTO request) {
        return userService.resetPassword(request);
    }

    @GetMapping("/profile")
    public UserResponseDTO profile(@RequestParam String emailId) {
        return userService.getProfile(emailId);
    }

    @PostMapping("/logout")
    public UserResponseDTO logout(@RequestBody UserRequestDTO request) {
        return userService.logout(request.getSessionId());
    }
}
