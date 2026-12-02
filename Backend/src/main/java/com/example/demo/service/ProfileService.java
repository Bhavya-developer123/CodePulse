package com.example.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.dto.UserResponseDto;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UserRepository;

@Service
public class ProfileService {

    @Autowired
    private UserRepository userRepository;

    public UserResponseDto getMyProfile(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return convertToResponse(user);
    }

    public UserResponseDto updateMyProfile(
            String email,
            ProfileUpdateRequest dto) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        user.setName(dto.getName().trim());
        user.setCollege(
                dto.getCollege() == null ? "" : dto.getCollege().trim()
        );

        User updatedUser = userRepository.save(user);

        return convertToResponse(updatedUser);
    }

    private UserResponseDto convertToResponse(User user) {

        return UserResponseDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .college(user.getCollege())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .build();
    }
}