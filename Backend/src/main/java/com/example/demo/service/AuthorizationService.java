
package com.example.demo.service;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service("authorizationService")
@RequiredArgsConstructor
public class AuthorizationService {

    private final UserRepository userRepository;

    public boolean isOwnerOrAdmin(Authentication authentication, String username) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        String email = authentication.getName();

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return false;
        }

        if ("ADMIN".equals(user.getRole())) {
            return true;
        }

        // Compare email with email, not name with email
        return user.getEmail().equalsIgnoreCase(username);
    }
}
