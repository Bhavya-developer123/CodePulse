package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;

import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.dto.UserResponseDto;
import com.example.demo.service.ProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/profile")
@PreAuthorize("isAuthenticated()")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @GetMapping("/me")
    public UserResponseDto getMyProfile(Authentication authentication) {

        String email = authentication.getName();

        return profileService.getMyProfile(email);
    }

    @PutMapping("/me")
    public UserResponseDto updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest dto) {

        String email = authentication.getName();

        return profileService.updateMyProfile(email, dto);
    }
}