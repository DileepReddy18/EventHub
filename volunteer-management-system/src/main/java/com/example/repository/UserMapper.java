package com.example.repository;

import com.example.model.dto.UserRequestDTO;
import com.example.model.dto.UserResponseDTO;
import com.example.model.entity.UserDetails;

public class UserMapper {

    public static UserResponseDTO toResponseDTO(UserDetails user) {
        if (user == null) return null;

        UserResponseDTO dto = new UserResponseDTO();
        dto.setEmailId(user.getEmailId());
        dto.setPhoneNumber(user.getPhoneNumber());
        dto.setAddress(user.getAddress());
        dto.setUserRole(user.getUserRole());
        dto.setCreatedTime(user.getCreatedTime());
        return dto;
    }

    public static UserDetails toEntity(UserRequestDTO dto) {
        if (dto == null) return null;

        UserDetails user = new UserDetails();
        user.setEmailId(dto.getEmailId());
        user.setPassword(dto.getPassword());
        user.setPhoneNumber(dto.getPhoneNumber());
        user.setAddress(dto.getAddress());
        user.setUserRole(dto.getUserRole());
        return user;
    }

    public static void updateEntity(UserDetails user, UserRequestDTO dto) {
        if (dto.getPhoneNumber() != null) {
            user.setPhoneNumber(dto.getPhoneNumber());
        }
        if (dto.getAddress() != null) {
            user.setAddress(dto.getAddress());
        }
        if (dto.getNewPassword() != null) {
            user.setPassword(dto.getNewPassword());
        }
    }
}
